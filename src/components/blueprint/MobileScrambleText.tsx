import React, { useEffect, useRef, useState } from 'react';

const UPPER_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·—+';
const LOWER_GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789·—/';

// Shared passive scroll-direction tracker across all MobileScrambleText instances
let scrollTrackRefs = 0;
let lastKnownScrollY = 0;
let lastScrollDir: 'down' | 'up' = 'down';
let hasScrolledDownOnce = false;
const scrollListeners = new Set<() => void>();

function handleGlobalScroll() {
  const y = window.scrollY || document.documentElement.scrollTop || 0;
  if (y > lastKnownScrollY + 1) {
    lastScrollDir = 'down';
    if (y > 8) hasScrolledDownOnce = true;
  } else if (y < lastKnownScrollY - 1) {
    lastScrollDir = 'up';
  }
  lastKnownScrollY = y;
  scrollListeners.forEach((fn) => fn());
}

function retainScrollTracker(cb?: () => void) {
  if (typeof window === 'undefined') return;
  if (cb) scrollListeners.add(cb);
  if (scrollTrackRefs === 0) {
    lastKnownScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    lastScrollDir = 'down';
    window.addEventListener('scroll', handleGlobalScroll, { passive: true });
  }
  scrollTrackRefs += 1;
}

function releaseScrollTracker(cb?: () => void) {
  if (typeof window === 'undefined') return;
  if (cb) scrollListeners.delete(cb);
  scrollTrackRefs = Math.max(0, scrollTrackRefs - 1);
  if (scrollTrackRefs === 0) {
    window.removeEventListener('scroll', handleGlobalScroll);
  }
}

function pickScrambleGlyph(char: string, seed: number): string {
  if (char === ' ' || char === '\n' || char === '\t') return char;
  const isUpper = char >= 'A' && char <= 'Z';
  const pool = isUpper ? UPPER_GLYPHS : LOWER_GLYPHS;
  return pool[Math.abs(seed) % pool.length];
}

interface MobileScrambleTextProps {
  text: string;
  className?: string;
  /** Optional micro delay (ms) before starting the sweep once scrolled into view */
  delayMs?: number;
}

/**
 * Mobile-only (< 768px) Editorial Scramble-Decode Sweep animation triggered when
 * scrolling down into previously unseen headings/labels.
 * - Zero overhead on desktop/tablet (>= 768px): renders plain text directly.
 * - Zero layout shift: reserves exact final inline dimensions while decoding.
 * - Runs once per element; guaranteed never to leave any text hidden.
 */
export function MobileScrambleText({
  text,
  className = '',
  delayMs = 0,
}: MobileScrambleTextProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const decodedRef = useRef(false);
  const [phase, setPhase] = useState<'plain' | 'armed' | 'decoding' | 'done'>('plain');
  const [lockedText, setLockedText] = useState('');
  const [frontierText, setFrontierText] = useState('');
  const [showCaret, setShowCaret] = useState(false);

  // Sync text cleanly if language switches after decoding already completed
  useEffect(() => {
    if (decodedRef.current && phase === 'done') {
      setLockedText(text);
      setFrontierText('');
    }
  }, [text, phase]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (prefersReduced || !isMobile || decodedRef.current) {
      setPhase('plain');
      return;
    }

    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Only arm elements that start below the initial visible viewport fold
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top < window.innerHeight * 0.9) {
      decodedRef.current = true;
      setPhase('plain');
      return;
    }

    setPhase('armed');

    let rafId = 0;
    let delayTimer = 0;
    let caretFadeTimer = 0;
    let started = false;
    let pendingWhileIntro = false;

    const runDecode = () => {
      if (started) return;
      started = true;
      decodedRef.current = true;
      setPhase('decoding');
      setShowCaret(true);

      const chars = Array.from(text);
      const totalChars = chars.length;
      if (totalChars === 0) {
        setPhase('done');
        setShowCaret(false);
        return;
      }

      const duration = Math.min(640, Math.max(420, totalChars * 24));
      const frontierWidth = Math.min(3, Math.max(1, Math.round(totalChars * 0.18)));
      const startTime = performance.now();
      let lastGlyphStep = -1;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const rawT = Math.min(1, elapsed / duration);
        // Smooth easeOutCubic left-to-right editorial sweep
        const eased = 1 - Math.pow(1 - rawT, 3);
        const lockedCount = Math.max(0, Math.min(totalChars, Math.round(eased * totalChars)));
        const frontierEnd = Math.min(totalChars, lockedCount + (rawT < 0.96 ? frontierWidth : 0));
        const glyphStep = Math.floor(elapsed / 28);

        if (rawT >= 1) {
          setLockedText(text);
          setFrontierText('');
          setPhase('done');
          caretFadeTimer = window.setTimeout(() => {
            setShowCaret(false);
          }, 220);
          return;
        }

        if (glyphStep !== lastGlyphStep || lockedCount === totalChars) {
          lastGlyphStep = glyphStep;
          const locked = chars.slice(0, lockedCount).join('');
          let frontier = '';
          for (let i = lockedCount; i < frontierEnd; i++) {
            frontier += pickScrambleGlyph(chars[i], glyphStep * 7 + i * 13);
          }
          setLockedText(locked);
          setFrontierText(frontier);
        }

        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
    };

    const triggerNow = () => {
      if (started) return;
      observer.disconnect();
      const isScrollingDownward = lastScrollDir === 'down' || !hasScrolledDownOnce;
      if (isScrollingDownward) {
        if (delayMs > 0) {
          delayTimer = window.setTimeout(runDecode, delayMs);
        } else {
          runDecode();
        }
      } else {
        // Safeguard: if user skipped past rapidly and scrolled back up, reveal cleanly
        started = true;
        decodedRef.current = true;
        setLockedText(text);
        setFrontierText('');
        setShowCaret(false);
        setPhase('done');
      }
    };

    const onScrollTick = () => {
      if (started) return;
      if (document.querySelector('[data-liquid-intro="true"]')) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= 0) {
        // User flung/jumped completely past this heading — unlock cleanly immediately
        started = true;
        decodedRef.current = true;
        observer.disconnect();
        setLockedText(text);
        setFrontierText('');
        setShowCaret(false);
        setPhase('done');
        return;
      }
      if (pendingWhileIntro || (rect.top < window.innerHeight * 0.94 && rect.bottom > 0)) {
        pendingWhileIntro = false;
        triggerNow();
      }
    };

    retainScrollTracker(onScrollTick);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || started) return;
        if (document.querySelector('[data-liquid-intro="true"]')) {
          pendingWhileIntro = true;
          return;
        }
        triggerNow();
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.clearTimeout(delayTimer);
      window.clearTimeout(caretFadeTimer);
      releaseScrollTracker(onScrollTick);
    };
  }, [text, delayMs]);

  if (phase === 'plain') {
    return (
      <span ref={wrapRef} className={className}>
        {text}
      </span>
    );
  }

  const isOverlayActive = phase === 'armed' || phase === 'decoding' || showCaret;

  return (
    <span
      ref={wrapRef}
      data-mobile-scramble={phase}
      className={`relative inline-block align-baseline ${className}`}
    >
      {/* Reserve exact final text layout box (zero CLS) & keep real text for screen readers */}
      <span className={isOverlayActive ? 'invisible' : ''}>{text}</span>

      {isOverlayActive && (
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 -right-3 pointer-events-none select-none overflow-visible"
        >
          <span>{lockedText}</span>
          <span className="whitespace-nowrap">
            {frontierText && (
              <span className="opacity-50 rounded-[2px] bg-neutral-900/[0.07] dark:bg-white/[0.11] px-[1px]">
                {frontierText}
              </span>
            )}
            {showCaret && <span className="mobile-scramble-caret" />}
          </span>
        </span>
      )}
    </span>
  );
}
