import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { APP_TITLE, LOGO_IMAGE } from '@/src/data/platforms';

export function HeaderBar() {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-30 glass-panel">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-neon/50 bg-card">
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
              <ShieldCheck className="h-5 w-5 text-neon" />
            )}
          </div>
          <span className="whitespace-nowrap text-lg font-extrabold tracking-wide">
            <span className="neon-text">الزعيم</span>
          </span>
        </div>
      </div>
    </header>
  );
}
