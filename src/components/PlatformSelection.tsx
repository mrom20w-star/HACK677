import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, ShieldCheck, Zap } from 'lucide-react';
import { PLATFORMS, type PlatformInfo } from '@/src/data/platforms';
import { HeaderBar } from './HeaderBar';
import { ConnectionLoader } from './ConnectionLoader';
import { PlatformEmblem } from './CustomIcons';
import { useToast } from './ToastProvider';

interface PlatformSelectionProps {
  selected: PlatformInfo | null;
  onSelect: (platform: PlatformInfo) => void;
  onContinue: () => void;
}

export function PlatformSelection({ selected, onSelect, onContinue }: PlatformSelectionProps) {
  const [connecting, setConnecting] = useState(false);
  const { showToast } = useToast();

  const handleSelectPlatform = (platform: PlatformInfo) => {
    if (connecting) return;
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      onSelect(platform);
      showToast(
        'تم الاتصال بخوادم Linebet بنجاح',
        <PlatformEmblem className="h-7 w-7 shrink-0" />
      );
    }, 2400);
  };

  const handleContinue = () => {
    if (!selected) {
      showToast('الرجاء اختيار المنصة أولاً');
      return;
    }
    onContinue();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="relative min-h-screen pb-16"
    >
      <HeaderBar />

      <main className="relative mx-auto max-w-lg px-4 pt-8">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-neon">
              <Zap className="h-3.5 w-3.5" />
              <span>الخطوة 1 / 2</span>
            </div>
            <h1 className="mt-2 text-2xl font-black leading-tight tracking-tight">
              اختيار المنصة
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              اضغط على منصة Linebet للاتصال بخوادمها
            </p>
          </div>

          <div className="grid shrink-0 place-items-center rounded-2xl border border-border bg-card/40 px-4 py-2.5 text-center backdrop-blur-sm">
            <span className="text-lg font-black tabular-nums text-neon">{PLATFORMS.length}</span>
            <span className="text-[10px] font-bold text-muted-foreground">منصة متاحة</span>
          </div>
        </div>

        <div className="mt-6 space-y-3.5">
          {PLATFORMS.map((platform, idx) => {
            const isSelected = selected?.id === platform.id;
            return (
              <motion.button
                key={platform.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx, type: 'spring', stiffness: 220, damping: 24 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleSelectPlatform(platform)}
                className={`group relative w-full cursor-pointer overflow-hidden rounded-2xl border p-3.5 text-right transition-all duration-200 ${
                  isSelected
                    ? 'border-neon/70 bg-neon/[0.08] shadow-[0_0_28px_-12px_var(--neon)]'
                    : 'border-border bg-card/35 hover:border-neon/35'
                }`}
              >
                <div className="relative flex items-center gap-3.5">
                  <PlatformEmblem className="h-16 w-16 shrink-0" />

                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-base font-extrabold text-foreground">
                      {platform.name}
                    </span>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{platform.tagline}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold text-muted-foreground">
                      <span className="inline-flex items-center gap-1 text-neon">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        آمنة
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-foreground/90">كود: {platform.promo}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        إيداع {platform.depositEgp} ج.م / ${platform.depositUsd}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all ${
                      isSelected
                        ? 'border-neon bg-neon text-background shadow-[0_0_12px_var(--neon)]'
                        : 'border-border text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleContinue}
          className={`mt-7 btn-white ${selected ? '' : 'opacity-50'}`}
        >
          <span>متابعة</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </main>

      <ConnectionLoader open={connecting} />
    </motion.div>
  );
}
