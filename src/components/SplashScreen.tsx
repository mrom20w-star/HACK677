import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { APP_TITLE, LOGO_IMAGE } from '@/src/data/platforms';

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(onDone, 3000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      <div className="glow-pulse pointer-events-none absolute h-[26rem] w-[26rem] rounded-full bg-neon/12 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-0 h-40 w-full bg-gradient-to-t from-background to-transparent" />

      <div className="relative grid h-40 w-40 place-items-center">
        <span
          className="orbit-ring absolute inset-0 rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, color-mix(in oklab, var(--neon) 70%, transparent) 60deg, transparent 140deg)',
            maskImage: 'radial-gradient(circle, transparent 61%, black 62%)',
            WebkitMaskImage: 'radial-gradient(circle, transparent 61%, black 62%)',
          }}
        />
        <span className="absolute inset-[6px] rounded-full border border-neon/15" />
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 16 }}
          className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full luxe-card"
        >
          <span className="sheen -left-1/3" />
          {!logoError ? (
            <img
              src={LOGO_IMAGE}
              alt={APP_TITLE}
              width={112}
              height={112}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="absolute inset-0 h-full w-full rounded-full object-cover"
            />
          ) : (
            <ShieldCheck className="h-12 w-12 text-neon" />
          )}
        </motion.div>
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.55 }}
        className="relative mt-8 text-3xl font-black tracking-normal sm:text-4xl"
      >
        <span className="neon-text">الزعيم</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.55 }}
        className="relative mt-3 text-xs font-bold text-muted-foreground"
      >
        الإصدار الرسمي المعتمد
      </motion.p>

      <div className="relative mt-3 h-px w-40 bg-gradient-to-l from-transparent via-neon/60 to-transparent" />

      <div className="relative mt-8 w-64">
        <div className="h-[6px] overflow-hidden rounded-full border border-neon/20 bg-transparent">
          <motion.div
            className="h-full rounded-full bg-neon shadow-[0_0_14px_var(--neon)]"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 3, ease: [0.4, 0, 0.2, 1] }}
          />
        </div>
        <p className="mt-4 text-center text-xs tracking-wide text-muted-foreground">
          جارٍ تهيئة الاسكربت...
        </p>
      </div>
    </motion.div>
  );
}
