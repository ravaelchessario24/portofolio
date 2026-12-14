import React, { useEffect, useRef, useState } from 'react';

// Shared passive scroll listener across all MobileCurtainReveal instances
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
  /** Optional subtle stagger delay (ms) once scrolled into view */
  delayMs?: number;
}

/**
 * Ultra-lightweight Mobile-only (< 768px) Curtain Lift Reveal triggered once
 * when scrolling into previously unseen headings/labels.
 * - Echoes the post-Hello Editorial Curtain Lift aesthetic using pure GPU CSS
 *   (`clip-path` + `translate3d` + `opacity`) with zero per-frame JS loops.
 * - Zero overhead on desktop/tablet (>= 768px) or `prefers-reduced-motion`.
 * - Releases `will-change` and `clip-path` right after completion.
 * - Includes fast-scroll/anchor-jump safeguard so text can never stay hidden.
 */
export function MobileCurtainReveal({
  text,
  className = '',
  delayMs = 0,
}: MobileCurtainRevealProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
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

    const el = spanRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Elements already visible above the initial viewport fold stay immediately readable
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top < window.innerHeight * 0.92) {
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
      // Trigger on next frame so the armed initial state is painted cleanly first
      window.requestAnimationFrame(() => {
        setPhase('revealing');
        doneTimer = window.setTimeout(() => {
          setPhase('done');
        }, 600 + delayMs);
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
        // User jumped/scrolled cleanly past this element — unlock without delay
        finishImmediately();
        return;
      }
      if (pendingWhileIntro || (rect.top < window.innerHeight * 0.95 && rect.bottom > 0)) {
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
      { threshold: 0.08, rootMargin: '0px 0px -4% 0px' },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      cleanupIntroObserver();
      window.clearTimeout(doneTimer);
      releaseScrollCheck(checkPosition);
    };
  }, [delayMs]);

  if (phase === 'plain') {
    return (
      <span ref={spanRef} className={className}>
        {text}
      </span>
    );
  }

  return (
    <span
      ref={spanRef}
      data-mobile-curtain={phase}
      style={phase === 'revealing' && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`mobile-curtain-reveal ${className}`}
    >
      {text}
    </span>
  );
}
