import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Lock, Plane, Radio, SlidersHorizontal } from 'lucide-react';
import {
  fetchCrashState,
  sendCrashOverride,
  type CrashCurrentData,
  type CrashPhase,
} from '@/src/services/crashFirebase';
import { useToast } from '../ToastProvider';
import { GameActionButtons, GameShell } from './GameShell';

const VIEW_W = 380;
const VIEW_H = 210;
const START_PT = { x: 14, y: 192 };
const CTRL_1 = { x: VIEW_W * 0.38, y: 184 };
const CTRL_2 = { x: VIEW_W * 0.62, y: VIEW_H * 0.68 };
const END_PT = { x: 326, y: 48 };
const CURVE_PATH = `M ${START_PT.x} ${START_PT.y} C ${CTRL_1.x} ${CTRL_1.y}, ${CTRL_2.x} ${CTRL_2.y}, ${END_PT.x} ${END_PT.y}`;

function sampleBezier(t: number) {
  const u = 1 - t;
  const x =
    u * u * u * START_PT.x +
    3 * u * u * t * CTRL_1.x +
    3 * u * t * t * CTRL_2.x +
    t * t * t * END_PT.x;
  const y =
    u * u * u * START_PT.y +
    3 * u * u * t * CTRL_1.y +
    3 * u * t * t * CTRL_2.y +
    t * t * t * END_PT.y;
  const dx =
    3 * u * u * (CTRL_1.x - START_PT.x) +
    6 * u * t * (CTRL_2.x - CTRL_1.x) +
    3 * t * t * (END_PT.x - CTRL_2.x);
  const dy =
    3 * u * u * (CTRL_1.y - START_PT.y) +
    6 * u * t * (CTRL_2.y - CTRL_1.y) +
    3 * t * t * (END_PT.y - CTRL_2.y);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angle };
}

interface LockedPrediction {
  roundNumber: number;
  crashPoint: number;
}

const PHASE_LABELS: Record<CrashPhase, string> = {
  waiting: 'مرحلة الانتظار (قبل الإقلاع)',
  flight: 'الطيارة في حالة إقلاع',
  crashed: 'انتهت الجولة (انفجار)',
};

export function CrashGame({
  userId,
  onBack,
}: {
  userId: string;
  onBack: () => void;
}) {
  const [syncActive, setSyncActive] = useState(true);
  const [dbClosed, setDbClosed] = useState(false);
  const [closedMessage, setClosedMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);

  const [liveRound, setLiveRound] = useState<number | null>(null);
  const [livePhase, setLivePhase] = useState<CrashPhase | null>(null);
  const [lockedPrediction, setLockedPrediction] = useState<LockedPrediction | null>(null);

  const [progress, setProgress] = useState(0);
  const [showOverridePanel, setShowOverridePanel] = useState(false);
  const [overrideRound, setOverrideRound] = useState('');
  const [overridePoint, setOverridePoint] = useState('');
  const [sendingOverride, setSendingOverride] = useState(false);

  // Strict synchronization refs
  const lastShownRoundRef = useRef<number | null>(null);
  const observedBusyRoundRef = useRef<number | null>(null);
  const latestCurrentRef = useRef<CrashCurrentData | null>(null);
  const inFlightRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const { showToast } = useToast();

  const pollOnce = useCallback(async (signal?: AbortSignal) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const result = await fetchCrashState(signal);

      if (result.closed) {
        lastShownRoundRef.current = null;
        observedBusyRoundRef.current = null;
        latestCurrentRef.current = null;
        setLockedPrediction(null);
        setLivePhase(null);
        setLiveRound(null);
        setProgress(0);
        setDbClosed(true);
        setClosedMessage(result.closedReason ?? 'قاعدة البيانات مغلقة حالياً');
        setConnectionError(false);
        return;
      }

      setDbClosed(false);
      setClosedMessage('');
      setConnectionError(false);

      const data = result.current;
      if (!data) return;

      latestCurrentRef.current = data;
      setLiveRound(data.roundNumber);
      setLivePhase(data.phase);

      // Strict Gate: ONLY update prediction when:
      // 1) data.phase === "waiting"
      // 2) data.roundNumber !== lastShownRound (and strictly newer than last shown or mid-round observed)
      // 3) data.crashPoint >= 1
      const canShowPrediction =
        data.phase === 'waiting' &&
        data.roundNumber !== lastShownRoundRef.current &&
        (lastShownRoundRef.current === null || data.roundNumber > lastShownRoundRef.current) &&
        (observedBusyRoundRef.current === null || data.roundNumber > observedBusyRoundRef.current) &&
        data.crashPoint >= 1;

      if (canShowPrediction) {
        lastShownRoundRef.current = data.roundNumber;
        observedBusyRoundRef.current = null;
        setLockedPrediction({
          roundNumber: data.roundNumber,
          crashPoint: data.crashPoint,
        });
        setProgress(0);
      } else if (data.phase !== 'waiting' && lastShownRoundRef.current === null) {
        // User started mid-round: lock out current round and wait strictly for next round's waiting phase
        observedBusyRoundRef.current = data.roundNumber;
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setConnectionError(true);
      }
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  // Live 300ms Firebase REST polling when syncActive is enabled
  useEffect(() => {
    if (!syncActive) return;

    const controller = new AbortController();
    pollOnce(controller.signal);

    const intervalId = setInterval(() => {
      pollOnce(controller.signal);
    }, 300);

    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, [syncActive, pollOnce]);

  // Smooth curve flight animation matching locked round phase
  useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (!syncActive || dbClosed || !lockedPrediction || !liveRound || liveRound !== lockedPrediction.roundNumber) {
      setProgress(0);
      return;
    }

    if (livePhase === 'waiting') {
      setProgress(0.04);
      return;
    }

    if (livePhase === 'crashed') {
      setProgress(1);
      return;
    }

    if (livePhase === 'flight') {
      const flightStart = latestCurrentRef.current?.flightStartedAt ?? performance.now();
      const isEpoch = flightStart > 1_000_000_000_000;
      const estimatedDurationMs = Math.max(1400, Math.min(8000, (lockedPrediction.crashPoint - 1) * 1600));

      const step = () => {
        const elapsed = isEpoch ? Date.now() - flightStart : performance.now() - flightStart;
        const raw = Math.max(0.05, Math.min(0.96, elapsed / estimatedDurationMs));
        const eased = 1 - (1 - raw) ** 1.8;
        setProgress(eased);
        if (raw < 0.96) {
          rafRef.current = requestAnimationFrame(step);
        }
      };

      rafRef.current = requestAnimationFrame(step);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }
  }, [syncActive, dbClosed, livePhase, liveRound, lockedPrediction]);

  const handleStart = () => {
    if (syncActive) {
      pollOnce();
      showToast('التحديث التلقائي متصل ومفعّل');
      return;
    }
    lastShownRoundRef.current = null;
    observedBusyRoundRef.current = null;
    setLockedPrediction(null);
    setProgress(0);
    setSyncActive(true);
    showToast('تم تفعيل الربط التلقائي بقاعدة البيانات');
  };

  const handleReset = () => {
    setSyncActive(false);
    lastShownRoundRef.current = null;
    observedBusyRoundRef.current = null;
    setLockedPrediction(null);
    setLivePhase(null);
    setLiveRound(null);
    setProgress(0);
    showToast('تمت إعادة البدء وإيقاف المزامنة');
  };

  const handleSendOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dbClosed) {
      showToast('قاعدة البيانات مغلقة');
      return;
    }
    const targetRound = Number.parseInt(overrideRound, 10);
    const targetPoint = Number.parseFloat(overridePoint);
    setSendingOverride(true);
    try {
      const res = await sendCrashOverride(targetRound, targetPoint, latestCurrentRef.current);
      if (res.ok) {
        showToast(`تم إرسال Override للجولة #${targetRound}`);
        setOverrideRound('');
        setOverridePoint('');
      } else {
        showToast(res.error ?? 'تعذر إرسال Override');
      }
    } finally {
      setSendingOverride(false);
    }
  };

  const tip = sampleBezier(progress);
  const hasLockedDisplay = !dbClosed && lockedPrediction !== null;
  const isWaitingNextRound =
    syncActive && !dbClosed && lockedPrediction === null && livePhase !== null && livePhase !== 'waiting';

  return (
    <GameShell title="لعبة الطيارة" userId={userId} onBack={onBack}>
      {/* Live database status bar */}
      <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-border bg-card/50 px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {dbClosed ? (
            <>
              <Lock className="h-4 w-4 shrink-0 text-rose-400" />
              <span className="truncate font-bold text-rose-300">
                {closedMessage || 'قاعدة البيانات مغلقة'}
              </span>
            </>
          ) : !syncActive ? (
            <>
              <Radio className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate font-bold text-muted-foreground">
                المزامنة متوقفة — اضغط بدأ للربط
              </span>
            </>
          ) : connectionError ? (
            <>
              <Radio className="h-4 w-4 shrink-0 text-amber-400" />
              <span className="truncate font-bold text-amber-300">
                جارٍ إعادة الاتصال بقاعدة البيانات...
              </span>
            </>
          ) : (
            <>
              <Radio className="h-4 w-4 shrink-0 text-neon" />
              <span className="truncate font-bold text-foreground">
                {livePhase ? PHASE_LABELS[livePhase] : 'جارٍ الاتصال بقاعدة البيانات...'}
              </span>
            </>
          )}
        </div>

        {!dbClosed && liveRound !== null && (
          <span className="shrink-0 font-mono text-xs font-extrabold tabular-nums text-neon">
            #{liveRound}
          </span>
        )}
      </div>

      {/* Closed DB blocking notice OR Plane Trajectory Viewport */}
      {dbClosed ? (
        <div className="mt-4 flex h-[210px] flex-col items-center justify-center rounded-[25px] border border-rose-500/40 bg-rose-950/20 px-6 text-center">
          <Lock className="h-10 w-10 text-rose-400" />
          <p className="mt-3 text-base font-black text-rose-200">
            قاعدة البيانات مغلقة حالياً
          </p>
          <p className="mt-1 text-xs text-rose-300/80">
            تم إيقاف عرض أي توقعات لحين إعادة فتح المسار من قاعدة البيانات.
          </p>
        </div>
      ) : (
        <div
          className="relative mt-4 w-full overflow-hidden rounded-[25px] border border-neon/25 bg-gradient-to-b from-secondary/60 to-black"
          style={{ height: VIEW_H }}
        >
          <div className="pointer-events-none absolute inset-0 grid-veil opacity-60" />

          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="crashFill" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="var(--neon)" stopOpacity="0" />
                <stop offset="100%" stopColor="var(--neon)" stopOpacity="0.35" />
              </linearGradient>
              <clipPath id="crashClip">
                <rect x="0" y="0" width={Math.max(0, tip.x)} height={VIEW_H} />
              </clipPath>
            </defs>

            {progress > 0 && hasLockedDisplay && (
              <g clipPath="url(#crashClip)">
                <path
                  d={`${CURVE_PATH} L ${END_PT.x} ${VIEW_H} L ${START_PT.x} ${VIEW_H} Z`}
                  fill="url(#crashFill)"
                />
                <path
                  d={CURVE_PATH}
                  fill="none"
                  stroke="var(--neon)"
                  strokeWidth={4}
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 10px var(--neon))' }}
                />
              </g>
            )}
          </svg>

          {progress > 0 && hasLockedDisplay && (
            <div
              className="pointer-events-none absolute"
              style={{
                left: `${(tip.x / VIEW_W) * 100}%`,
                top: `${(tip.y / VIEW_H) * 100}%`,
                transform: `translate(-50%, -50%) rotate(${tip.angle}deg)`,
              }}
            >
              <svg
                viewBox="0 0 36 36"
                className="h-9 w-9 drop-shadow-[0_0_12px_rgba(56,189,248,0.95)]"
                aria-hidden="true"
              >
                <path
                  d="M32 18L6 8l4 10-4 10 26-10z"
                  fill="#38bdf8"
                  stroke="#e0f2fe"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M10 18h14" stroke="#0c4a6e" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            {hasLockedDisplay ? (
              <>
                <span className="mb-1 text-[11px] font-extrabold text-neon/90">
                  توقع الجولة #{lockedPrediction.roundNumber}
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-4xl font-black tabular-nums text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
                >
                  <span className="text-neon">x</span>
                  {lockedPrediction.crashPoint.toFixed(2)}
                </span>
                <span className="mt-1.5 text-[11px] font-bold text-muted-foreground">
                  {livePhase === 'waiting' && liveRound === lockedPrediction.roundNumber
                    ? 'النتيجة المؤكدة — جاهز للإقلاع'
                    : livePhase === 'flight' && liveRound === lockedPrediction.roundNumber
                      ? 'قفل التوقع مفعّل أثناء الطيران'
                      : 'انتهت الجولة — بانتظار الجولة الجديدة'}
                </span>
              </>
            ) : isWaitingNextRound ? (
              <div className="flex flex-col items-center gap-2">
                <Plane className="h-8 w-8 text-neon/70" />
                <span className="text-sm font-extrabold text-foreground">
                  الجولة #{liveRound} قيد التشغيل حالياً
                </span>
                <span className="text-xs text-muted-foreground">
                  بانتظار انتهائها وظهور توقع الجولة الجديدة في مرحلة الانتظار
                </span>
              </div>
            ) : (
              <span
                dir="ltr"
                className="font-mono text-4xl font-black tabular-nums text-white/60"
              >
                <span className="text-neon/60">x</span>1.00
              </span>
            )}
          </div>
        </div>
      )}

      <GameActionButtons onStart={handleStart} onReset={handleReset} />

      {/* Optional Override Control (strictly restricted to waiting or future rounds) */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowOverridePanel((prev) => !prev)}
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card/40 px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:border-neon/40 hover:text-foreground"
        >
          <SlidersHorizontal className="h-4 w-4 text-neon" />
          <span>{showOverridePanel ? 'إخفاء توقع مخصص (Override)' : 'إرسال توقع مخصص (Override)'}</span>
        </button>

        {showOverridePanel && (
          <form
            onSubmit={handleSendOverride}
            className="mt-3 space-y-3 rounded-2xl p-4 luxe-card"
          >
            <span className="luxe-hairline-top" />
            <p className="text-[11px] text-muted-foreground">
              يُقبل الإرسال فقط للجولة الحالية أثناء مرحلة الانتظار أو لجولة قادمة لم تبدأ بعد.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                min={1}
                step={1}
                required
                value={overrideRound}
                onChange={(e) => setOverrideRound(e.target.value)}
                placeholder={liveRound ? `رقم الجولة (مثلاً ${liveRound + 1})` : 'رقم الجولة'}
                className="h-11 rounded-xl border border-border bg-black/30 px-3 font-mono text-xs font-bold text-foreground outline-none focus:border-neon"
              />
              <input
                type="number"
                min={1}
                step={0.01}
                required
                value={overridePoint}
                onChange={(e) => setOverridePoint(e.target.value)}
                placeholder="القيمة (مثلاً 2.50)"
                className="h-11 rounded-xl border border-border bg-black/30 px-3 font-mono text-xs font-bold text-foreground outline-none focus:border-neon"
              />
            </div>
            <button
              type="submit"
              disabled={sendingOverride || dbClosed}
              className="btn-white h-11 text-sm disabled:opacity-50"
            >
              {sendingOverride ? 'جارٍ الإرسال...' : 'حفظ التوقع المخصص'}
            </button>
          </form>
        )}
      </div>
    </GameShell>
  );
}
