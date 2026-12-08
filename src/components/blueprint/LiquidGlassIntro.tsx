import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GlassSlideToConfirm } from '@/components/liquid-glass';
import helloAppleData from '@/content/hello-apple.json';
import { triggerHapticAndSound } from '@/lib/feedback';
import { dashedX, dashedY } from './BlueprintHelpers';
import type { Lang } from './blueprintData';

type IntroStage = 'slide' | 'leaving-slide' | 'hello' | 'skeleton' | 'exiting' | 'done';

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function PortfolioLoadingSkeleton() {
  return (
    <div
      data-intro-skeleton="true"
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden bg-[var(--background)]"
    >
      {/* Matching Micro-Dotted Vertical Portfolio Rails */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 left-2.5 sm:left-4 md:left-[15%] lg:left-[18%] xl:left-[26%] w-[1px] opacity-65"
        style={dashedY}
      />
      <div
        className="pointer-events-none absolute top-0 bottom-0 right-2.5 sm:right-4 md:right-[15%] lg:right-[18%] xl:right-[26%] w-[1px] opacity-65"
        style={dashedY}
      />

      {/* Desktop Left Margin Skeleton: Scroll Ruler + 3 Stickers */}
      <div className="pointer-events-none fixed inset-0 hidden lg:block">
        <div className="absolute top-[22vh] right-[calc(82%+24px)] xl:right-[calc(74%+32px)] flex flex-col items-end gap-5 mt-3">
          <div className="flex flex-col items-end gap-2">
            <div className="intro-skel-bone h-3 w-7 rounded" />
            <div className="intro-skel-bone h-[76px] w-1.5 rounded-full" />
          </div>
          <div className="flex flex-col items-end gap-2 pt-2">
            <div className="intro-skel-bone h-2.5 w-9 rounded" />
            <div className="intro-skel-bone h-10 w-10 rounded-xl" />
            <div className="intro-skel-bone h-10 w-10 rounded-xl" />
            <div className="intro-skel-bone h-10 w-10 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Desktop Right Margin Skeleton: INDEX + Nav Links + Say Hi */}
      <div className="pointer-events-none fixed inset-0 hidden lg:block">
        <div className="absolute top-[22vh] left-[calc(82%+24px)] xl:left-[calc(74%+32px)] flex flex-col gap-3.5 mt-3">
          <div className="intro-skel-bone h-2.5 w-11 rounded mb-1" />
          <div className="intro-skel-bone h-3.5 w-20 rounded" />
          <div className="intro-skel-bone h-3.5 w-16 rounded" />
          <div className="intro-skel-bone h-3.5 w-12 rounded" />
          <div className="intro-skel-bone h-3.5 w-[72px] rounded" />
          <div className="intro-skel-bone h-3.5 w-[76px] rounded" />
          <div className="intro-skel-bone h-3.5 w-16 rounded" />
          <div className="pt-3 mt-1 border-t border-neutral-200/70 dark:border-neutral-800/70">
            <div className="intro-skel-bone h-8 w-[88px] rounded-full" />
          </div>
        </div>
      </div>

      {/* Center Column Mirroring Exact Portfolio Geometry 1:1 */}
      <div className="mx-2.5 sm:mx-4 md:mx-[15%] lg:mx-[18%] xl:mx-[26%]">
        {/* Header Pixel Banner Skeleton + Floating Clock & Controls Pills */}
        <div className="relative h-[19vh] sm:h-[22vh] min-h-[164px] sm:min-h-[196px] w-full overflow-hidden">
          <div className="intro-skel-bone h-full w-full" />
          <div className="absolute top-3 left-3 right-3 sm:top-3.5 sm:left-4 sm:right-4 flex items-center justify-between">
            <div className="intro-skel-bone h-[30px] w-[92px] rounded-full bg-white/70 dark:bg-neutral-900/70" />
            <div className="intro-skel-bone h-[34px] w-[122px] rounded-full bg-white/70 dark:bg-neutral-900/70" />
          </div>
        </div>

        {/* Horizontal Divider 1 */}
        <div className="relative w-full h-[1px]">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-[1px] opacity-65"
            style={dashedX}
          />
        </div>

        {/* Overlapping Circular Avatar + Tommy Resting Pill Skeleton */}
        <div className="relative z-10 px-4 sm:px-5 flex items-end justify-between gap-4">
          <div className="intro-skel-bone -mt-[42px] sm:-mt-[48px] w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-full shrink-0 border-[4px] border-[var(--background)]" />
          <div className="intro-skel-bone mb-1 h-7 w-10 rounded-xl opacity-75" />
        </div>

        {/* Hero Typography + Bio + Stacked Pill CTAs Skeleton */}
        <div className="pt-4 sm:pt-5 px-4 sm:px-5 pb-6">
          <div className="intro-skel-bone h-3 w-36 rounded" />

          <div className="mt-3 space-y-2.5">
            <div className="intro-skel-bone h-8 sm:h-10 w-[78%] max-w-[420px] rounded-lg" />
            <div className="intro-skel-bone h-8 sm:h-10 w-[56%] max-w-[310px] rounded-lg" />
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 sm:gap-6 items-end">
            <div className="space-y-2 max-w-[44ch]">
              <div className="intro-skel-bone h-3.5 w-full rounded" />
              <div className="intro-skel-bone h-3.5 w-[92%] rounded" />
              <div className="intro-skel-bone h-3.5 w-[68%] rounded" />
            </div>

            <div className="flex flex-row sm:flex-col gap-2 sm:min-w-[158px]">
              <div className="intro-skel-bone h-[38px] w-[138px] sm:w-[158px] rounded-full" />
              <div className="intro-skel-bone h-[38px] w-[132px] sm:w-[158px] rounded-full" />
            </div>
          </div>

          {/* Social Row + Resume Pill Skeleton */}
          <div className="mt-5 pt-4 border-t border-neutral-200/70 dark:border-neutral-800/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="intro-skel-bone h-3.5 w-24 rounded" />
              <div className="intro-skel-bone h-3.5 w-24 rounded" />
              <div className="intro-skel-bone h-3.5 w-16 rounded" />
            </div>
            <div className="intro-skel-bone h-8 w-[86px] rounded-full" />
          </div>
        </div>

        {/* Horizontal Divider 2 */}
        <div className="relative w-full h-[1px]">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-[1px] opacity-65"
            style={dashedX}
          />
        </div>

        {/* Experience Section + Cards Skeleton */}
        <div className="px-4 sm:px-5 pt-6 space-y-3.5">
          <div className="intro-skel-bone h-6 w-32 rounded-md mb-4" />
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-neutral-200/70 dark:border-neutral-800/70 p-3.5 sm:p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="intro-skel-bone w-10 h-10 rounded-lg shrink-0" />
                <div className="space-y-2 flex-1 max-w-[260px]">
                  <div className="intro-skel-bone h-3.5 w-[80%] rounded" />
                  <div className="intro-skel-bone h-3 w-[54%] rounded" />
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0">
                <div className="intro-skel-bone h-3 w-28 rounded" />
                <div className="intro-skel-bone h-2.5 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Bottom Liquid Glass Dock Skeleton (< lg) */}
      <div
        className="fixed inset-x-0 bottom-3.5 flex justify-center px-3 lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="w-full max-w-[368px] flex items-center gap-2.5">
          <div className="intro-skel-bone flex-1 h-12 rounded-full" />
          <div className="intro-skel-bone w-12 h-12 rounded-full shrink-0" />
        </div>
      </div>
    </div>
  );
}

export function LiquidGlassIntro({
  lang = 'en',
  onComplete,
}: {
  lang?: Lang;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<IntroStage>('slide');
  const lottieContainerRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const skeletonStartedRef = useRef(false);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const beginExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    setStage('exiting');
    schedule(() => {
      setStage('done');
      onComplete?.();
    }, 440);
  }, [clearTimers, onComplete, schedule]);

  // After Apple Hello completes, show crisp architectural loading skeletons briefly before revealing live page
  const enterSkeletonPhase = useCallback(() => {
    if (finishedRef.current || skeletonStartedRef.current) return;
    skeletonStartedRef.current = true;
    clearTimers();
    setStage('skeleton');
    schedule(() => {
      beginExit();
    }, 880);
  }, [beginExit, clearTimers, schedule]);

  // Lock page scroll while the opening intro veil is active
  useEffect(() => {
    if (stage === 'done') return;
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
          schedule(() => enterSkeletonPhase(), 1000);
          return;
        }

        // Start right before the first pen stroke (frame 20 of 720) at graceful Apple pace
        instance.setSpeed(1.18);
        instance.goToAndPlay(20, true);

        instance.addEventListener('enterFrame', (e) => {
          if (e && typeof e.currentTime === 'number' && e.currentTime >= 688) {
            enterSkeletonPhase();
          }
        });
        instance.addEventListener('complete', () => {
          enterSkeletonPhase();
        });
      })
      .catch(() => {
        schedule(() => enterSkeletonPhase(), 300);
      });

    // Safety ceiling so the user is never stuck even if a frame callback is throttled
    const safetyTimer = schedule(() => enterSkeletonPhase(), 6500);

    return () => {
      destroyed = true;
      window.clearTimeout(safetyTimer);
      anim?.destroy();
    };
  }, [stage, enterSkeletonPhase, schedule]);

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

  const isExiting = stage === 'exiting';
  const showSlider = stage === 'slide' || stage === 'leaving-slide';
  const sliderFadingOut = stage === 'leaving-slide';
  const showHello = stage === 'hello';
  const showSkeleton = stage === 'skeleton' || stage === 'exiting';

  return (
    <div
      data-liquid-intro="true"
      data-intro-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'id' ? 'Pembuka Portofolio Ravael' : 'Ravael Portfolio Welcome'}
      className={`fixed inset-0 z-[100] overflow-hidden select-none bg-[var(--background)] ${
        showSkeleton ? 'block' : 'flex flex-col items-center justify-center px-6'
      }`}
      style={{
        opacity: isExiting ? 0 : 1,
        transition: 'opacity 440ms cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: isExiting ? 'none' : 'auto',
      }}
    >
      {/* Stage 1: Pure Clean Canvas + Chunky XL Liquid Glass Slide-to-Explore (zero frame lines, zero eyebrow text) */}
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
        >
          <div
            ref={lottieContainerRef}
            aria-label="Hello"
            className="w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] md:w-[420px] md:h-[420px] dark:invert"
          />
        </div>
      )}

      {/* Stage 3: Brief 1:1 Architectural Loading Skeletons before revealing the live portfolio */}
      {showSkeleton && <PortfolioLoadingSkeleton />}

      {/* Quiet accessible skip affordance during Slider & Hello stages */}
      {!showSkeleton && (
        <button
          type="button"
          data-intro-skip="true"
          onClick={() => {
            triggerHapticAndSound('tap');
            beginExit();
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
