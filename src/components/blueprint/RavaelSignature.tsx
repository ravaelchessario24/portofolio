import React, { useEffect, useRef, useState } from 'react';
import type { Lang } from '../../lib/content';
import { triggerHapticAndSound } from '../../lib/feedback';

interface RavaelSignatureProps {
  lang: Lang;
  className?: string;
}

/**
 * Authentic calligraphic SVG trace of Ravael's real handwritten signature
 * (including the sweeping "R", cursive "avael", infinity loop, oval, 3-point crown & 3 dots).
 * - Animates ink stroke-by-stroke when scrolled into view
 * - Clicking/tapping anywhere replays the full drawing animation from scratch
 * - Uses currentColor so it adapts seamlessly between Light & Dark Mode
 */
export function RavaelSignature({ lang, className = '' }: RavaelSignatureProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleReplay = () => {
    triggerHapticAndSound('tap');
    setHasEntered(true);
    setReplayKey((k) => k + 1);
  };

  return (
    <button
      ref={containerRef}
      type="button"
      data-ravael-signature="true"
      data-sig-replay={replayKey}
      onClick={handleReplay}
      aria-label={
        lang === 'id'
          ? 'Tanda tangan Ravael — klik untuk memutar ulang animasi'
          : "Ravael's signature — click to replay drawing animation"
      }
      title={lang === 'id' ? 'Klik untuk ulang animasi TTD' : 'Click to replay signature'}
      className={`group relative inline-flex flex-col items-start text-left select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 rounded-lg transition-opacity ${className}`}
    >
      <svg
        key={replayKey}
        viewBox="68 26 346 248"
        className={`w-[162px] sm:w-[178px] h-auto text-neutral-900 dark:text-neutral-100 overflow-visible ${
          hasEntered ? 'ravael-sig-active' : 'opacity-0'
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.55"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* 1. Inner R diagonal accent */}
        <path
          pathLength={1}
          d="M 167 140 C 157 156, 145 174, 134 190"
          className="sig-stroke"
          style={{ '--sig-delay': '0.06s', '--sig-dur': '0.24s' } as React.CSSProperties}
        />

        {/* 2. Main R diagonal spine + bottom-left swirl */}
        <path
          pathLength={1}
          d="M 191 128 C 172 158, 142 206, 102 263 C 110 246, 118 228, 115 220 C 109 213, 88 220, 74 244"
          className="sig-stroke"
          style={{ '--sig-delay': '0.24s', '--sig-dur': '0.46s' } as React.CSSProperties}
        />

        {/* 3. Sweeping R arch + waist loop + grand underline + right upward flourish */}
        <path
          pathLength={1}
          d="M 149 122 C 134 130, 118 134, 115 123 C 111 106, 134 83, 171 84 C 208 85, 229 112, 224 148 C 219 180, 198 199, 169 204 C 154 206, 149 199, 155 190 C 161 181, 173 185, 176 200 C 179 221, 192 243, 224 247 C 266 251, 314 249, 344 239 C 378 227, 401 190, 394 161 C 392 153, 386 150, 380 151"
          className="sig-stroke"
          style={{ '--sig-delay': '0.62s', '--sig-dur': '0.82s' } as React.CSSProperties}
        />

        {/* 4. Cursive "avael" + tall right loop + bottom-right infinity tail */}
        <path
          pathLength={1}
          d="M 232 199 C 223 197, 220 209, 227 208 C 231 207, 232 202, 232 201 C 231 207, 235 210, 240 207 C 243 205, 244 201, 245 201 C 243 206, 241 212, 244 211 C 254 203, 275 186, 285 167 C 287 163, 282 162, 278 170 C 272 182, 265 198, 263 209 C 263 213, 269 208, 271 203 C 269 211, 276 213, 281 204 C 284 200, 278 206, 281 211 C 284 214, 291 216, 298 214 C 304 212, 305 206, 302 206 C 299 206, 300 214, 307 213 C 325 204, 355 178, 364 150 C 369 135, 360 128, 350 133 C 340 139, 338 166, 339 196 C 340 227, 342 252, 356 262 C 371 271, 396 266, 402 248 C 408 228, 391 212, 366 212 C 342 212, 309 224, 281 244"
          className="sig-stroke"
          style={{ '--sig-delay': '1.34s', '--sig-dur': '0.84s' } as React.CSSProperties}
        />

        {/* 5. Small oval below crown */}
        <path
          pathLength={1}
          d="M 176 70 C 181 66, 193 67, 192 73 C 191 79, 179 81, 174 75 C 172 72, 174 69, 178 69"
          className="sig-stroke"
          style={{ '--sig-delay': '2.08s', '--sig-dur': '0.24s' } as React.CSSProperties}
        />

        {/* 6. Crown base arc */}
        <path
          pathLength={1}
          d="M 172 60 C 179 58, 188 58, 194 60"
          className="sig-stroke"
          style={{ '--sig-delay': '2.28s', '--sig-dur': '0.16s' } as React.CSSProperties}
        />

        {/* 7. Three-pointed crown */}
        <path
          pathLength={1}
          d="M 163 57 L 162 47 L 172 52 L 181 42 L 189 51 L 200 44 L 199 56"
          className="sig-stroke"
          style={{ '--sig-delay': '2.40s', '--sig-dur': '0.32s' } as React.CSSProperties}
        />

        {/* 8. Three tiny crown dots */}
        <circle
          cx="160"
          cy="40"
          r="2.1"
          fill="currentColor"
          stroke="none"
          className="sig-dot"
          style={{ '--sig-delay': '2.68s' } as React.CSSProperties}
        />
        <circle
          cx="182"
          cy="34"
          r="2.2"
          fill="currentColor"
          stroke="none"
          className="sig-dot"
          style={{ '--sig-delay': '2.76s' } as React.CSSProperties}
        />
        <circle
          cx="201"
          cy="36"
          r="2.1"
          fill="currentColor"
          stroke="none"
          className="sig-dot"
          style={{ '--sig-delay': '2.84s' } as React.CSSProperties}
        />
      </svg>
    </button>
  );
}
