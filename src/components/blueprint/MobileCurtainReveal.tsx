import React, { useEffect, useRef, useState } from 'react';

// Shared passive scroll listener across all MobileCurtainBlock instances
let scrollListenerRefs = 0;
const scrollCallbacks = new Set<() => void>();

function handleSharedScroll() {
  scrollCallbacks.forEach((fn) => fn());
}

function retainScrollCheck(cb: () => void) {
  if (typeof window === 'undefined') return;
  scrollCallbacks.add(cb);
  if (scrollListenerRefs === 0) {
    window.addEventListener('scroll', handleSharedScroll, { passive: true });
  }
  scrollListenerRefs += 1;
}

function releaseScrollCheck(cb: () => void) {
  if (typeof window === 'undefined') return;
  scrollCallbacks.delete(cb);
  scrollListenerRefs = Math.max(0, scrollListenerRefs - 1);
  if (scrollListenerRefs === 0) {
    window.removeEventListener('scroll', handleSharedScroll);
  }
}

interface MobileCurtainRevealProps {
  text: string;
  className?: string;
  delayMs?: number;
}

/**
 * Headings stay crisp and immediately legible on all devices;
 * the mobile curtain-lift animation now lives on section UI/UX content blocks (`MobileCurtainBlock`).
 */
export function MobileCurtainReveal({ text, className = '' }: MobileCurtainRevealProps) {
  return <span className={className}>{text}</span>;
}

interface MobileCurtainBlockProps {
  children: React.ReactNode;
  className?: string;
  /** Optional subtle stagger delay (ms) once scrolled into view on mobile */
  delayMs?: number;
}

/**
 * Mobile-Only (< 768px) UI/UX Content Curtain Lift Reveal:
 * - Lifts each UI/UX section body/card upward out of a rounded bottom curtain mask
 *   as the visitor scrolls down on mobile devices.
 * - Pure GPU-composited (`clip-path` + `translate3d` + `scale` + `opacity`) with zero per-frame JS loops.
 * - Zero overhead on desktop/tablet (>= 768px) or `prefers-reduced-motion`.
 * - Releases `clip-path` and `will-change` immediately after animation completes so shadows/overflow stay intact.
 * - Includes fast-scroll & anchor-jump safeguard so content can never remain hidden.
 */
export function MobileCurtainBlock({
  children,
  className = '',
  delayMs = 0,
}: MobileCurtainBlockProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  const revealedRef = useRef(false);
  const [phase, setPhase] = useState<'plain' | 'armed' | 'revealing' | 'done'>('plain');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (prefersReduced || !isMobile || revealedRef.current) {
      setPhase('plain');
      return;
    }

    const el = blockRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Blocks already above the initial viewport fold stay immediately visible
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top < window.innerHeight * 0.9) {
      revealedRef.current = true;
      setPhase('plain');
      return;
    }

    setPhase('armed');

    let started = false;
    let pendingWhileIntro = false;
    let doneTimer = 0;
    let introObserver: MutationObserver | null = null;

    const cleanupIntroObserver = () => {
      if (introObserver) {
        introObserver.disconnect();
        introObserver = null;
      }
    };

    const finishImmediately = () => {
      if (started) return;
      started = true;
      revealedRef.current = true;
      observer.disconnect();
      cleanupIntroObserver();
      setPhase('done');
    };

    const startReveal = () => {
      if (started) return;
      started = true;
      revealedRef.current = true;
      observer.disconnect();
      cleanupIntroObserver();
      window.requestAnimationFrame(() => {
        setPhase('revealing');
        doneTimer = window.setTimeout(() => {
          setPhase('done');
        }, 680 + delayMs);
      });
    };

    const watchIntroRemoval = () => {
      if (introObserver || typeof MutationObserver === 'undefined') return;
      introObserver = new MutationObserver(() => {
        if (!document.querySelector('[data-liquid-intro="true"]')) {
          cleanupIntroObserver();
          if (pendingWhileIntro && !started) {
            pendingWhileIntro = false;
            startReveal();
          }
        }
      });
      introObserver.observe(document.body, { childList: true, subtree: true });
    };

    const checkPosition = () => {
      if (started) return;
      if (document.querySelector('[data-liquid-intro="true"]')) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= 0) {
        finishImmediately();
        return;
      }
      if (pendingWhileIntro || (rect.top < window.innerHeight * 0.94 && rect.bottom > 0)) {
        pendingWhileIntro = false;
        startReveal();
      }
    };

    retainScrollCheck(checkPosition);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || started) return;
        if (document.querySelector('[data-liquid-intro="true"]')) {
          pendingWhileIntro = true;
          watchIntroRemoval();
          return;
        }
        startReveal();
      },
      { threshold: 0.06, rootMargin: '0px 0px -16px 0px' },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      cleanupIntroObserver();
      releaseScrollCheck(checkPosition);
      window.clearTimeout(doneTimer);
    };
  }, [delayMs]);

  return (
    <div
      ref={blockRef}
      data-mobile-curtain-block={phase}
      style={
        phase === 'revealing' && delayMs > 0
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={`mobile-curtain-block ${className}`}
    >
      {children}
    </div>
  );
}
