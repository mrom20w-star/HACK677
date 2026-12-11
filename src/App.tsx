import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { type PlatformInfo } from '@/src/data/platforms';
import { bindGlobalClickSound } from '@/src/utils/sound';
import { ToastProvider } from '@/src/components/ToastProvider';
import { AtmosphericBackdrop, ParticleNetwork } from '@/src/components/BackgroundEffects';
import { SplashScreen } from '@/src/components/SplashScreen';
import { PlatformSelection } from '@/src/components/PlatformSelection';
import { TermsVerification } from '@/src/components/TermsVerification';
import { CrashGame } from '@/src/components/games/CrashGame';

type ScreenStep = 'splash' | 'platform' | 'terms' | 'game';

export default function App() {
  const [step, setStep] = useState<ScreenStep>('splash');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformInfo | null>(null);
  const [userId, setUserId] = useState('');

  useEffect(() => bindGlobalClickSound(), []);

  return (
    <ToastProvider>
      <div dir="rtl" className="relative min-h-screen bg-background text-foreground">
        <AtmosphericBackdrop />
        <ParticleNetwork count={90} />

        <div className="relative z-10">
          <AnimatePresence mode="wait">
            {step === 'splash' && (
              <SplashScreen key="splash" onDone={() => setStep('platform')} />
            )}

            {step === 'platform' && (
              <PlatformSelection
                key="platform"
                selected={selectedPlatform}
                onSelect={setSelectedPlatform}
                onContinue={() => setStep('terms')}
              />
            )}

            {step === 'terms' && (
              <TermsVerification
                key="terms"
                platform={selectedPlatform}
                initialUserId={userId}
                onBackToPlatforms={() => setStep('platform')}
                onVerified={(_gameId, verifiedId) => {
                  setUserId(verifiedId);
                  setStep('game');
                }}
              />
            )}

            {step === 'game' && (
              <CrashGame
                key="crash"
                userId={userId}
                onBack={() => setStep('terms')}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </ToastProvider>
  );
}
