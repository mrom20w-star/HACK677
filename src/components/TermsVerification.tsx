import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BadgeDollarSign,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Copy,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import {
  GAMES,
  TELEGRAM_URL,
  type GameId,
  type PlatformInfo,
} from '@/src/data/platforms';
import { HeaderBar } from './HeaderBar';
import { ConnectionLoader } from './ConnectionLoader';
import { ActivationModal } from './ActivationModal';
import { PlatformEmblem, StepBadgeIcon, type StepIconKind } from './CustomIcons';
import { useToast } from './ToastProvider';

interface TermsVerificationProps {
  platform: PlatformInfo | null;
  initialUserId?: string;
  onBackToPlatforms: () => void;
  onVerified: (gameId: GameId, userId: string) => void;
}

function isValidUserId(value: string): boolean {
  return /^\d+$/.test(value.trim());
}

function StepTimelineCard({
  index,
  title,
  subtitle,
  iconKind,
  done,
  isLast,
  children,
}: {
  index: number;
  title: string;
  subtitle?: string;
  iconKind: StepIconKind;
  done?: boolean;
  isLast?: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04 * index, type: 'spring', stiffness: 220, damping: 26 }}
      className="relative pr-9"
    >
      {!isLast && (
        <span className="absolute bottom-[-1.25rem] right-[13px] top-8 w-px bg-gradient-to-b from-neon/45 to-transparent" />
      )}
      <span
        className={`step-chip absolute right-0 top-2 tabular-nums transition-colors ${
          done ? '!bg-neon !text-background' : ''
        }`}
      >
        {done ? <CheckCircle2 className="h-4 w-4" /> : index}
      </span>

      <div className="group relative overflow-hidden rounded-2xl p-4 luxe-card transition-all duration-300 hover:border-neon/35">
        <span className="luxe-hairline-top" />
        <span className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-neon/10 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <StepBadgeIcon kind={iconKind} />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-extrabold leading-6 text-foreground">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>
        {children}
      </div>
    </motion.section>
  );
}

export function TermsVerification({
  platform,
  initialUserId = '',
  onBackToPlatforms,
  onVerified,
}: TermsVerificationProps) {
  const [userId, setUserId] = useState(initialUserId);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [connectingGame, setConnectingGame] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const { showToast } = useToast();

  const platformName = platform?.name ?? 'Linebet';
  const promoCode = platform?.promo?.trim() ?? 'AZ55';
  const depositEgp = platform?.depositEgp ?? 200;
  const depositUsd = platform?.depositUsd ?? 4;

  const validId = isValidUserId(userId);
  const completedCount = [validId, Boolean(selectedGame)].filter(Boolean).length;

  const handleCopyPromo = async () => {
    if (!promoCode) return;
    try {
      await navigator.clipboard.writeText(promoCode);
    } catch {
      // Clipboard fallback ignored
    }
    showToast(`تم نسخ البروموكود: ${promoCode}`);
  };

  const handleSelectGame = (gameId: GameId) => {
    if (connectingGame) return;
    setConnectingGame(true);
    setTimeout(() => {
      setConnectingGame(false);
      setSelectedGame(gameId);
      showToast('تم الاتصال بلعبة الطيارة بنجاح');
    }, 2200);
  };

  const handleVerify = () => {
    if (!validId) {
      showToast('الرجاء إدخال رقم الـ ID الخاص بك');
      return;
    }
    if (!selectedGame) {
      showToast('الرجاء اختيار لعبة الطيارة');
      return;
    }
    setVerifying(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="relative min-h-screen"
    >
      <HeaderBar />

      <main className="relative mx-auto max-w-lg px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToPlatforms}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card/50 px-3 py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:border-neon/40 hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" />
            <span>الرجوع للمنصة</span>
          </button>
          <span className="text-xs font-bold text-muted-foreground">الخطوة 2 من 2</span>
        </div>

        <div className="relative overflow-hidden rounded-3xl p-4 luxe-card">
          <span className="luxe-hairline-top" />
          <span className="sheen" />

          <div className="relative flex items-center gap-3">
            <PlatformEmblem className="h-12 w-12 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-muted-foreground">إعداد الحساب والربط</p>
              <h1 className="text-lg font-black leading-snug text-foreground">
                الرجاء إكمال الشروط الآتية
              </h1>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-bold text-neon">
              <ShieldCheck className="h-4 w-4" />
              <span>{platformName}</span>
            </span>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-neon shadow-[0_0_12px_var(--neon)]"
              animate={{ width: `${20 + completedCount * 40}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}
            />
          </div>
        </div>

        <div className="mt-7 space-y-5">
          <StepTimelineCard
            index={1}
            title="الانضمام إلى قناة التلجرام"
            subtitle="لمتابعة التحديثات والإشارات اليومية"
            iconKind="telegram"
          >
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-white-outline mt-4"
            >
              <span>انضمام</span>
            </a>
          </StepTimelineCard>

          <StepTimelineCard
            index={2}
            title="التسجيل بالبروموكود الخاص بالاسكربت"
            subtitle="أدخل الكود أثناء إنشاء الحساب على منصة Linebet"
            iconKind="promo"
          >
            {promoCode ? (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-neon/25 bg-black/25 px-3 py-2.5">
                <span className="font-mono text-xl font-black tracking-[0.25em] text-foreground">
                  {promoCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-neon/40 bg-neon/10 px-3 py-1.5 text-xs font-bold text-neon transition-colors hover:bg-neon/20"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>نسخ الكود</span>
                </button>
              </div>
            ) : (
              <div className="mt-4 flex items-center justify-center rounded-xl border border-dashed border-neon/30 bg-black/25 px-4 py-3 text-center">
                <span className="text-xs font-bold text-muted-foreground">
                  في انتظار إضافة البروموكود الخاص بالمنصة
                </span>
              </div>
            )}
          </StepTimelineCard>

          <StepTimelineCard
            index={3}
            title={`إيداع مبلغ بحد أدنى ${depositEgp} جنيه أو ${depositUsd} دولار`}
            subtitle="الحد الأدنى لتشغيل الاسكربت على حسابك"
            iconKind="deposit"
          >
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-border bg-black/20 p-3 text-center transition-colors hover:border-neon/40">
                <Banknote className="mx-auto h-6 w-6 text-neon" />
                <p className="mt-1 text-lg font-black tabular-nums text-foreground">
                  {depositEgp} EGP
                </p>
                <p className="text-[11px] text-muted-foreground">الجنيه المصري</p>
              </div>
              <div className="rounded-xl border border-border bg-black/20 p-3 text-center transition-colors hover:border-neon/40">
                <BadgeDollarSign className="mx-auto h-6 w-6 text-neon" />
                <p className="mt-1 text-lg font-black tabular-nums text-foreground">
                  ${depositUsd} USD
                </p>
                <p className="text-[11px] text-muted-foreground">الدولار الأمريكي</p>
              </div>
            </div>
          </StepTimelineCard>

          <StepTimelineCard
            index={4}
            title="إدخل الـ ID الخاص بك"
            subtitle="رقم الحساب داخل منصة Linebet"
            iconKind="id"
            done={validId}
          >
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              placeholder="أدخل رقم الـ ID هنا..."
              className="mt-4 h-12 w-full rounded-xl border border-border bg-black/25 px-4 font-mono text-sm font-bold text-foreground outline-none transition-colors placeholder:font-sans placeholder:font-normal placeholder:text-muted-foreground focus:border-neon focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--neon)_15%,transparent)]"
            />
          </StepTimelineCard>

          <StepTimelineCard
            index={5}
            title="اختيار اللعبة المطلوبة"
            subtitle="اللعبة المتاحة على اسكربت الزعيم"
            iconKind="game"
            done={Boolean(selectedGame)}
            isLast
          >
            <div className="mt-4">
              {GAMES.map((game) => {
                const active = selectedGame === game.id;
                const imgFailed = failedImages[game.id];
                return (
                  <motion.button
                    key={game.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectGame(game.id)}
                    className={`relative flex h-32 w-full cursor-pointer items-end justify-center overflow-hidden rounded-2xl border bg-slate-900 text-sm font-extrabold transition-all hover:border-neon/60 ${
                      active
                        ? 'border-neon text-neon shadow-[0_0_28px_-6px_var(--neon)]'
                        : 'border-border text-foreground'
                    }`}
                  >
                    {!imgFailed ? (
                      <img
                        src={game.image}
                        alt={game.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [game.id]: true }))
                        }
                        className="absolute inset-0 h-full w-full object-cover opacity-85"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-slate-900 via-sky-950/60 to-slate-950">
                        <Plane className="h-10 w-10 text-neon/60" />
                      </div>
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                    <span className="relative z-10 mb-3 flex items-center gap-2 px-3 text-center leading-tight">
                      <Plane className="h-4 w-4 text-neon" />
                      <span>{game.name}</span>
                    </span>
                    {active && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute left-3 top-3 z-10"
                      >
                        <CheckCircle2 className="h-6 w-6 text-neon drop-shadow-[0_0_8px_var(--neon)]" />
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </StepTimelineCard>
        </div>

        <button
          type="button"
          onClick={handleVerify}
          className="btn-white mb-12 mt-8 h-14 text-lg"
        >
          التحقق
        </button>
      </main>

      <ConnectionLoader open={connectingGame} />
      <ActivationModal
        open={verifying}
        onDone={() => {
          setVerifying(false);
          if (selectedGame) {
            onVerified(selectedGame, userId.trim());
          }
        }}
      />
    </motion.div>
  );
}
