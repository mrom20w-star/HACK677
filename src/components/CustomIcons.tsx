import React from 'react';
import {
  Send,
  TicketPercent,
  Wallet,
  IdCard,
  Plane,
} from 'lucide-react';

export function PlatformEmblem({ className = 'h-16 w-16' }: { id?: string; className?: string }) {
  return (
    <div
      className={`${className} relative grid place-items-center overflow-hidden rounded-xl border border-sky-400/40 bg-gradient-to-br from-slate-900 via-sky-950/85 to-slate-950 shadow-inner`}
    >
      <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
        <defs>
          <linearGradient id="linebetGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>
        <rect
          x="6"
          y="6"
          width="52"
          height="52"
          rx="14"
          fill="none"
          stroke="url(#linebetGrad)"
          strokeWidth="2.4"
          opacity="0.45"
        />
        <path
          d="M20 18h7.5v21.5H45V46H20V18z"
          fill="url(#linebetGrad)"
        />
        <circle cx="43" cy="21" r="4" fill="#38bdf8" />
      </svg>
    </div>
  );
}

export type StepIconKind = 'telegram' | 'promo' | 'deposit' | 'id' | 'game';

export function StepBadgeIcon({ kind }: { kind: StepIconKind }) {
  const icons: Record<StepIconKind, React.ReactNode> = {
    telegram: <Send className="h-5 w-5 text-neon" />,
    promo: <TicketPercent className="h-5 w-5 text-neon" />,
    deposit: <Wallet className="h-5 w-5 text-neon" />,
    id: <IdCard className="h-5 w-5 text-neon" />,
    game: <Plane className="h-5 w-5 text-neon" />,
  };

  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-neon/25 bg-neon/8 shadow-[0_0_20px_-8px_var(--neon)]">
      {icons[kind]}
    </span>
  );
}
