import React, { useEffect, useRef } from 'react';

interface InteractiveFooterGrassProps {
  isDark: boolean;
  className?: string;
}

/**
 * Full-bleed edge-to-edge interactive meadow grass footer.
 * - Spans 100% viewport width from far-left to far-right edge
 * - 3 layered organic Bézier grass blades + subtle wildflowers (day) / drifting fireflies (night)
 * - Silky spring-pendulum physics reacting to gentle rolling breeze + mouse/touch cursor sweeps
 * - Harmonizes dynamically with Light Mode (sunlit meadow) and Dark Mode (moonlit night grass)
 * - Automatically pauses off-screen via IntersectionObserver and respects prefers-reduced-motion
 */
export function InteractiveFooterGrass({
  isDark,
  className = '',
}: InteractiveFooterGrassProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(isDark);

  useEffect(() => {
    darkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let count = 0;

    // Flat typed arrays for 60fps spring-pendulum blade simulation
    let bx = new Float32Array(0);
    let bh = new Float32Array(0);
    let bw = new Float32Array(0);
    let bLean = new Float32Array(0);
    let bStiff = new Float32Array(0);
    let bAngle = new Float32Array(0);
    let bVel = new Float32Array(0);
    let bLayer = new Uint8Array(0);
    let bTone = new Float32Array(0);
    let bFlower = new Uint8Array(0); // 0 = none, 1 = white daisy, 2 = soft buttercup

    // Subtle night fireflies hovering gently above the grass
    const FIREFLY_COUNT = 16;
    const flyX = new Float32Array(FIREFLY_COUNT);
    const flyY = new Float32Array(FIREFLY_COUNT);
    const flyPhase = new Float32Array(FIREFLY_COUNT);
    const flySpeed = new Float32Array(FIREFLY_COUNT);

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerVx = 0;
    let lastPointerX = -9999;
    let pointerActive = false;
    let isVisible = false;
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 2.4;

    const seedRand = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    const buildMeadow = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(96, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Dense, lush blade count scaled smoothly to full screen width (~320 on mobile, ~760 on 1440px desktop)
      const backCount = Math.round(width * 0.2);
      const midCount = Math.round(width * 0.19);
      const frontCount = Math.round(width * 0.15);
      count = backCount + midCount + frontCount;

      bx = new Float32Array(count);
      bh = new Float32Array(count);
      bw = new Float32Array(count);
      bLean = new Float32Array(count);
      bStiff = new Float32Array(count);
      bAngle = new Float32Array(count);
      bVel = new Float32Array(count);
      bLayer = new Uint8Array(count);
      bTone = new Float32Array(count);
      bFlower = new Uint8Array(count);

      let idx = 0;
      const layerSpecs = [
        { n: backCount, layer: 0, hMin: 0.28, hMax: 0.56, wMin: 1.7, wMax: 2.8, flowerRate: 0.0 },
        { n: midCount, layer: 1, hMin: 0.36, hMax: 0.72, wMin: 2.1, wMax: 3.6, flowerRate: 0.032 },
        { n: frontCount, layer: 2, hMin: 0.44, hMax: 0.86, wMin: 2.5, wMax: 4.3, flowerRate: 0.045 },
      ];

      for (const spec of layerSpecs) {
        for (let i = 0; i < spec.n; i++) {
          const r1 = seedRand(idx * 1.13 + 7.2);
          const r2 = seedRand(idx * 2.71 + 19.4);
          const r3 = seedRand(idx * 3.97 + 41.1);
          const r4 = seedRand(idx * 5.31 + 83.7);
          const r5 = seedRand(idx * 7.19 + 11.3);

          // Even horizontal distribution with organic jitter across full 0..width
          const step = width / Math.max(1, spec.n);
          const x = (i + r1 * 0.92) * step;

          // Subtle natural rolling mound height contour across screen width
          const hill = 0.86 + 0.18 * Math.sin((x / width) * Math.PI * 3.1 + 0.5) + 0.08 * Math.cos((x / width) * Math.PI * 6.5);

          bx[idx] = x;
          bh[idx] = height * (spec.hMin + r2 * (spec.hMax - spec.hMin)) * hill;
          bw[idx] = spec.wMin + r3 * (spec.wMax - spec.wMin);
          bLean[idx] = (r4 - 0.48) * 0.28;
          bStiff[idx] = 0.055 + r5 * 0.045;
          bAngle[idx] = bLean[idx];
          bVel[idx] = 0;
          bLayer[idx] = spec.layer;
          bTone[idx] = r3;
          bFlower[idx] =
            r5 < spec.flowerRate * 0.65
              ? 1
              : r5 < spec.flowerRate
                ? 2
                : 0;
          idx += 1;
        }
      }

      for (let f = 0; f < FIREFLY_COUNT; f++) {
        flyX[f] = seedRand(f * 13.7 + 3.1) * width;
        flyY[f] = height * (0.14 + seedRand(f * 29.3 + 8.7) * 0.58);
        flyPhase[f] = seedRand(f * 41.9) * Math.PI * 2;
        flySpeed[f] = 0.65 + seedRand(f * 53.1) * 0.85;
      }
    };

    const drawMeadow = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - lastTs) / 16.6667));
      lastTs = now;
      if (!prefersReduced) {
        elapsed += dt * 0.016667;
      }

      ctx.clearRect(0, 0, width, height);
      if (count === 0) return;

      const dark = darkRef.current;
      const reach = width < 500 ? 78 : 118;
      const reachSq = reach * reach;
      const baseY = height + 3;

      // Decay pointer horizontal velocity smoothly
      pointerVx *= Math.pow(0.84, dt);

      // Update physics + draw layer by layer (back -> mid -> front)
      for (let layer = 0; layer < 3; layer++) {
        for (let i = 0; i < count; i++) {
          if (bLayer[i] !== layer) continue;

          const x = bx[i];
          const h = bh[i];
          const halfBase = bw[i] * 0.5;

          // Natural rolling wind wave (gentle & organic)
          const windPrimary = Math.sin(x * 0.0055 - elapsed * 1.45 + layer * 0.55) * 0.13;
          const windGust = Math.sin(x * 0.014 - elapsed * 2.35 + bTone[i] * 3.0) * 0.048;
          const targetAngle = bLean[i] + windPrimary + windGust;

          if (!prefersReduced) {
            if (pointerActive) {
              const tipApproxY = baseY - h * 0.62;
              const dx = x - pointerX;
              const dy = tipApproxY - pointerY;
              const dSq = dx * dx + dy * dy;
              if (dSq < reachSq) {
                const dist = Math.sqrt(dSq);
                const falloff = 1 - dist / reach;
                // Part blades outward around cursor + impart directional sweep momentum
                const dirAway = dx >= 0 ? 1 : -1;
                const partForce = dirAway * falloff * falloff * 0.14;
                const sweepForce = Math.max(-0.22, Math.min(0.22, pointerVx * 0.0085)) * falloff;
                bVel[i] += (partForce + sweepForce) * dt;
              }
            }

            // Damped spring-pendulum return
            const force = (targetAngle - bAngle[i]) * bStiff[i];
            bVel[i] = (bVel[i] + force * dt) * Math.pow(0.87, dt);
            bAngle[i] += bVel[i] * dt;
            // Clamp extreme bend so blades stay graceful
            if (bAngle[i] > 1.15) bAngle[i] = 1.15;
            if (bAngle[i] < -1.15) bAngle[i] = -1.15;
          } else {
            bAngle[i] = targetAngle;
          }

          const a = bAngle[i];
          const tipX = x + Math.sin(a) * h;
          const tipY = baseY - Math.cos(a * 0.72) * h;
          const ctrlX = x + Math.sin(a * 0.45) * h * 0.52;
          const ctrlY = baseY - h * 0.52;

          // Harmonious botanical greens (Daytime sunlit meadow vs Nighttime moonlit emerald)
          const t = bTone[i];
          if (dark) {
            if (layer === 0) {
              ctx.fillStyle = `hsl(${158 + t * 14}, ${30 + t * 10}%, ${10 + t * 5}%)`;
            } else if (layer === 1) {
              ctx.fillStyle = `hsl(${152 + t * 14}, ${36 + t * 12}%, ${15 + t * 7}%)`;
            } else {
              ctx.fillStyle = `hsl(${146 + t * 14}, ${40 + t * 12}%, ${21 + t * 9}%)`;
            }
          } else {
            if (layer === 0) {
              ctx.fillStyle = `hsl(${128 + t * 18}, ${34 + t * 12}%, ${42 + t * 10}%)`;
            } else if (layer === 1) {
              ctx.fillStyle = `hsl(${118 + t * 20}, ${42 + t * 14}%, ${36 + t * 12}%)`;
            } else {
              ctx.fillStyle = `hsl(${112 + t * 18}, ${48 + t * 14}%, ${32 + t * 14}%)`;
            }
          }

          // Smooth tapering organic blade silhouette via twin quadratic curves
          ctx.beginPath();
          ctx.moveTo(x - halfBase, baseY);
          ctx.quadraticCurveTo(ctrlX - halfBase * 0.45, ctrlY, tipX, tipY);
          ctx.quadraticCurveTo(ctrlX + halfBase * 0.45, ctrlY, x + halfBase, baseY);
          ctx.closePath();
          ctx.fill();

          // Tiny delicate wildflower bud on select mid/front stems
          const fl = bFlower[i];
          if (fl > 0) {
            const fx = tipX;
            const fy = tipY + 1;
            if (fl === 1) {
              ctx.fillStyle = dark ? 'rgba(226, 232, 240, 0.72)' : 'rgba(255, 255, 255, 0.94)';
              ctx.beginPath();
              ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = dark ? '#eab308' : '#facc15';
              ctx.beginPath();
              ctx.arc(fx, fy, 1.0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = dark ? 'rgba(250, 204, 21, 0.62)' : 'rgba(253, 224, 71, 0.92)';
              ctx.beginPath();
              ctx.arc(fx, fy, 1.9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Soft grounded base turf bar along the very bottom pixel edge (no abrupt gaps)
      const turfGrad = ctx.createLinearGradient(0, height - 18, 0, height);
      if (dark) {
        turfGrad.addColorStop(0, 'rgba(6, 22, 18, 0)');
        turfGrad.addColorStop(1, 'rgba(6, 22, 18, 0.92)');
      } else {
        turfGrad.addColorStop(0, 'rgba(27, 67, 50, 0)');
        turfGrad.addColorStop(1, 'rgba(34, 84, 58, 0.85)');
      }
      ctx.fillStyle = turfGrad;
      ctx.fillRect(0, height - 18, width, 18);

      // Gentle glowing fireflies drifting over the meadow in Dark Mode
      if (dark) {
        for (let f = 0; f < FIREFLY_COUNT; f++) {
          const ph = flyPhase[f] + elapsed * flySpeed[f];
          const x = (flyX[f] + Math.sin(ph * 0.7) * 24 + width) % width;
          const y = flyY[f] + Math.cos(ph * 1.1) * 9;
          const alpha = 0.22 + 0.62 * (0.5 + 0.5 * Math.sin(ph * 2.1));

          const grad = ctx.createRadialGradient(x, y, 0.4, x, y, 7.5);
          grad.addColorStop(0, `rgba(254, 249, 195, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(250, 204, 21, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, 7.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      drawMeadow(now);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    buildMeadow();
    drawMeadow(performance.now());

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx >= -80 && nx <= rect.width + 80 && ny >= -60 && ny <= rect.height + 40) {
        if (lastPointerX !== -9999) {
          pointerVx = nx - lastPointerX;
        }
        lastPointerX = nx;
        pointerX = nx;
        pointerY = ny;
        pointerActive = true;
      } else {
        pointerActive = false;
        lastPointerX = -9999;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      lastPointerX = -9999;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            buildMeadow();
            drawMeadow(performance.now());
          })
        : null;
    ro?.observe(wrap);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) {
                if (prefersReduced) {
                  drawMeadow(performance.now());
                } else {
                  startLoop();
                }
              } else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.01 },
          )
        : null;
    io?.observe(wrap);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      data-interactive-grass="true"
      data-grass-mode={isDark ? 'night' : 'day'}
      aria-hidden="true"
      className={`relative w-full h-[126px] sm:h-[152px] overflow-hidden select-none touch-pan-y ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
