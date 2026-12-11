import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, ShieldCheck, UserRound } from 'lucide-react';
import { APP_TITLE, LOGO_IMAGE } from '@/src/data/platforms';

export function GameShell({
  title,
  userId,
  onBack,
  children,
}: {
  title: React.ReactNode;
  userId: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const [logoError, setLogoError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="relative min-h-screen"
    >
      <main className="relative mx-auto max-w-lg px-4 pb-14 pt-5">
        <div className="flex items-center justify-between gap-3 overflow-hidden rounded-2xl px-3.5 py-3 luxe-card">
          <span className="luxe-hairline-top" />
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-neon/40 text-neon transition-colors hover:bg-neon/10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full ring-1 ring-neon/40">
              <UserRound className="h-4 w-4 text-neon" />
            </span>
            <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">
              User ID :
            </span>
            <span className="truncate font-mono text-sm font-black tabular-nums text-foreground">
              {userId || '—'}
            </span>
          </div>

          <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-neon/40 bg-card">
            {!logoError ? (
              <img
                src={LOGO_IMAGE}
                alt={APP_TITLE}
                width={36}
                height={36}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <ShieldCheck className="h-4 w-4 text-neon" />
            )}
          </div>
        </div>

        <h1 className="mt-5 text-center text-2xl font-black tracking-wide neon-text">
          {title}
        </h1>

        {children}
      </main>
    </motion.div>
  );
}

export function GameActionButtons({
  onStart,
  onReset,
}: {
  onStart: () => void;
  onReset: () => void;
}) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      <button type="button" onClick={onStart} className="btn-white">
        بدأ
      </button>
      <button type="button" onClick={onReset} className="btn-white-outline">
        اعاده بدأ
      </button>
    </div>
  );
}
