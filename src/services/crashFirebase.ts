export const CRASH_DB_URL = 'https://mrwan-dd795-default-rtdb.firebaseio.com';

export type CrashPhase = 'waiting' | 'flight' | 'crashed';

export interface CrashCurrentData {
  roundNumber: number;
  phase: CrashPhase;
  crashPoint: number;
  roundStartedAt?: number;
  flightStartedAt?: number;
  updatedAt?: number;
  clientId?: string;
}

export interface CrashPollResult {
  closed: boolean;
  closedReason?: string;
  current: CrashCurrentData | null;
}

function isPermissionErrorPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') return false;
  const err = (payload as { error?: unknown }).error;
  if (typeof err === 'string') {
    const upper = err.toUpperCase();
    return upper.includes('PERMISSION_DENIED') || upper.includes('PERMISSION DENIED');
  }
  return false;
}

function isValidCrashCurrent(data: unknown): data is CrashCurrentData {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  const phaseValid = d.phase === 'waiting' || d.phase === 'flight' || d.phase === 'crashed';
  const roundValid = typeof d.roundNumber === 'number' && Number.isInteger(d.roundNumber) && d.roundNumber > 0;
  const pointValid = typeof d.crashPoint === 'number' && Number.isFinite(d.crashPoint);
  return phaseValid && roundValid && pointValid;
}

export async function fetchCrashState(signal?: AbortSignal): Promise<CrashPollResult> {
  const cacheBust = `t=${Date.now()}`;
  const [enabledRes, currentRes] = await Promise.all([
    fetch(`${CRASH_DB_URL}/crash/enabled.json?${cacheBust}`, {
      cache: 'no-store',
      signal,
    }),
    fetch(`${CRASH_DB_URL}/crash/current.json?${cacheBust}`, {
      cache: 'no-store',
      signal,
    }),
  ]);

  if (
    enabledRes.status === 401 ||
    enabledRes.status === 403 ||
    currentRes.status === 401 ||
    currentRes.status === 403
  ) {
    return {
      closed: true,
      closedReason: 'قاعدة البيانات مغلقة (PERMISSION_DENIED)',
      current: null,
    };
  }

  if (!enabledRes.ok || !currentRes.ok) {
    throw new Error(`HTTP error: ${enabledRes.status}/${currentRes.status}`);
  }

  const [enabledJson, currentJson] = await Promise.all([
    enabledRes.json(),
    currentRes.json(),
  ]);

  if (isPermissionErrorPayload(enabledJson) || isPermissionErrorPayload(currentJson)) {
    return {
      closed: true,
      closedReason: 'قاعدة البيانات مغلقة (PERMISSION_DENIED)',
      current: null,
    };
  }

  if (enabledJson === false || currentJson === false) {
    return {
      closed: true,
      closedReason: 'قاعدة البيانات مغلقة حالياً',
      current: null,
    };
  }

  if (!isValidCrashCurrent(currentJson)) {
    return {
      closed: false,
      current: null,
    };
  }

  return {
    closed: false,
    current: currentJson,
  };
}

export async function sendCrashOverride(
  roundNumber: number,
  crashPoint: number,
  currentState: CrashCurrentData | null
): Promise<{ ok: boolean; error?: string }> {
  if (!Number.isInteger(roundNumber) || roundNumber <= 0) {
    return { ok: false, error: 'رقم الجولة غير صالح' };
  }
  if (!Number.isFinite(crashPoint) || crashPoint < 1) {
    return { ok: false, error: 'قيمة الانفجار يجب أن تكون 1.00 أو أكبر' };
  }

  if (currentState) {
    const isCurrentWaiting =
      roundNumber === currentState.roundNumber && currentState.phase === 'waiting';
    const isFutureRound = roundNumber > currentState.roundNumber;

    if (!isCurrentWaiting && !isFutureRound) {
      return {
        ok: false,
        error: 'ممنوع إرسال Override لجولة بدأت بالفعل أو انتهت؛ أرسل للجولة الحالية أثناء waiting أو جولة قادمة',
      };
    }
  }

  const payload = {
    roundNumber,
    crashPoint: Number(crashPoint.toFixed(2)),
    updatedAt: Date.now(),
  };

  const res = await fetch(`${CRASH_DB_URL}/crash/override.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (res.status === 401 || res.status === 403) {
    return { ok: false, error: 'قاعدة البيانات مغلقة (PERMISSION_DENIED)' };
  }

  const body = await res.json().catch(() => null);
  if (!res.ok || isPermissionErrorPayload(body)) {
    return { ok: false, error: 'تعذر كتابة التوقع المخصص في قاعدة البيانات' };
  }

  return { ok: true };
}
