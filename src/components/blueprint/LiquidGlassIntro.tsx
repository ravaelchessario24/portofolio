import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GlassSlideToConfirm } from '@/components/liquid-glass';
import helloAppleData from '@/content/hello-apple.json';
import { triggerHapticAndSound } from '@/lib/feedback';
import type { Lang } from './blueprintData';

type IntroStage = 'slide' | 'leaving-slide' | 'hello' | 'curtain-lift' | 'done';

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function LiquidGlassIntro({
  lang = 'en',
  onRevealStart,
  onComplete,
}: {
  lang?: Lang;
  onRevealStart?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<IntroStage>('slide');
  const lottieContainerRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const curtainStartedRef = useRef(false);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Editorial Curtain Lift: lifts the clean intro canvas smoothly upward while triggering staggered hero reveal beneath
  const startCurtainLift = useCallback(() => {
    if (finishedRef.current || curtainStartedRef.current) return;
    curtainStartedRef.current = true;
    clearTimers();
    setStage('curtain-lift');
    onRevealStartRef.current?.();
    schedule(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setStage('done');
      onCompleteRef.current?.();
    }, 700);
  }, [clearTimers, schedule]);

  // Lock page scroll while the opening intro veil is active (unlocks as soon as curtain lifts)
  useEffect(() => {
    if (stage === 'done' || stage === 'curtain-lift') return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [stage]);

  // Cleanup any pending timeouts on unmount
  useEffect(() => () => clearTimers(), [clearTimers]);

  // Play Apple's calligraphic "hello" Lottie SVG animation once Stage 2 starts
  useEffect(() => {
    if (stage !== 'hello') return;
    const container = lottieContainerRef.current;
    if (!container) return;

    let destroyed = false;
    let anim: import('lottie-web').AnimationItem | null = null;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('lottie-web/build/player/lottie_light')
      .then((mod) => {
        if (destroyed || !lottieContainerRef.current) return;
        const lottie = mod.default ?? mod;
        const instance = lottie.loadAnimation({
          container: lottieContainerRef.current,
          renderer: 'svg',
          loop: false,
          autoplay: false,
          animationData: helloAppleData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: false,
          },
        });
        anim = instance;

        if (prefersReduced) {
          instance.goToAndPlay(360, true);
          schedule(() => startCurtainLift(), 900);
          return;
        }

        // Start right before the first pen stroke (frame 20 of 720) at graceful Apple pace
        instance.setSpeed(1.18);
        instance.goToAndPlay(20, true);

        instance.addEventListener('enterFrame', (e) => {
          if (e && typeof e.currentTime === 'number' && e.currentTime >= 688) {
            startCurtainLift();
          }
        });
        instance.addEventListener('complete', () => {
          startCurtainLift();
        });
      })
      .catch(() => {
        schedule(() => startCurtainLift(), 300);
      });

    // Safety ceiling so the user is never stuck even if a frame callback is throttled
    const safetyTimer = schedule(() => startCurtainLift(), 6500);

    return () => {
      destroyed = true;
      window.clearTimeout(safetyTimer);
      anim?.destroy();
    };
  }, [stage, startCurtainLift, schedule]);

  const handleConfirm = useCallback(async () => {
    triggerHapticAndSound('tap');
    await wait(1400);
    if (finishedRef.current) return;
    triggerHapticAndSound('switch');
    // Hold the confirmed checkmark state cleanly before transitioning into Apple Hello
    schedule(() => {
      if (finishedRef.current) return;
      setStage('leaving-slide');
      schedule(() => {
        if (finishedRef.current) return;
        setStage('hello');
      }, 360);
    }, 1050);
  }, [schedule]);

  if (stage === 'done') return null;

  const isLifting = stage === 'curtain-lift';
  const showSlider = stage === 'slide' || stage === 'leaving-slide';
  const sliderFadingOut = stage === 'leaving-slide';
  const showHello = stage === 'hello' || stage === 'curtain-lift';

  return (
    <div
      data-liquid-intro="true"
      data-intro-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'id' ? 'Pembuka Portofolio Ravael' : 'Ravael Portfolio Welcome'}
      className={`intro-editorial-curtain fixed inset-0 z-[100] overflow-hidden select-none bg-[var(--background)] flex flex-col items-center justify-center px-6 ${
        isLifting ? 'is-lifting' : ''
      }`}
    >
      {/* Stage 1: Pure Clean Canvas + Chunky XL Liquid Glass Slide-to-Explore */}
      {showSlider && (
        <div
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center"
          style={{
            opacity: sliderFadingOut ? 0 : 1,
            transform: sliderFadingOut ? 'scale(0.94) translateY(-4px)' : 'scale(1) translateY(0)',
            filter: sliderFadingOut ? 'blur(6px)' : 'blur(0px)',
            transition:
              'opacity 340ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1), filter 320ms ease',
          }}
        >
          <GlassSlideToConfirm
            className="w-full max-w-[332px] sm:max-w-[356px]"
            size="xl"
            fill={false}
            pendingLabel="Opening"
            successLabel=" "
            fillClassName="bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
            resetAfter={0}
            onConfirm={handleConfirm}
          >
            Slide to explore
          </GlassSlideToConfirm>
        </div>
      )}

      {/* Stage 2: Pure Clean Canvas + Apple Calligraphic "hello" Lottie Animation */}
      {showHello && (
        <div
          data-intro-hello="true"
          className="relative z-10 flex items-center justify-center"
          style={{
            opacity: isLifting ? 0 : 1,
            transform: isLifting ? 'scale(1.04) translateY(-20px)' : 'scale(1) translateY(0)',
            filter: isLifting ? 'blur(4px)' : 'blur(0px)',
            transition:
              'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 320ms ease',
          }}
        >
          <div
            ref={lottieContainerRef}
            aria-label="Hello"
            className="w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] md:w-[420px] md:h-[420px] dark:invert"
          />
        </div>
      )}

      {/* Subtle architectural bottom hairline riding up with the curtain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-neutral-300/70 dark:bg-neutral-800/80"
        style={{
          opacity: isLifting ? 1 : 0,
          transition: 'opacity 180ms ease',
        }}
      />

      {/* Quiet accessible skip affordance during Slider & Hello stages */}
      {!isLifting && (
        <button
          type="button"
          data-intro-skip="true"
          onClick={() => {
            triggerHapticAndSound('tap');
            startCurtainLift();
          }}
          className="absolute bottom-7 sm:bottom-9 z-20 px-3 py-1.5 rounded-full text-[10.5px] font-mono uppercase tracking-[0.18em] text-neutral-400 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-200 transition-colors cursor-pointer bg-transparent border-0"
        >
          {lang === 'id' ? 'Lewati' : 'Skip'}
        </button>
      )}
    </div>
  );
}

export default LiquidGlassIntro;
