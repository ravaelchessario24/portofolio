import React, { useEffect, useRef } from 'react';
import type { Lang } from './blueprintData';

/* ==========================================================================
   SHARED 4x4 BAYER ORDERED-DITHERING MATRIX
   ========================================================================== */
const BAYER4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

/* ==========================================================================
   1. DITHERED PIXEL WAVE HEADER BANNER
      Flowing 4x4 Bayer-dithered organic pixel waves (Emerald-Teal -> Sunrise Amber)
      dissolving seamlessly into the page background (zero floating particles).
   ========================================================================== */
export function DitheredPixelBanner({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const CELL = 4; // Crisp 4px architectural pixel grid matching reference density
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let lastTs = 0;
    let t = 0.85; // Clean curated initial phase

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(120, parent.clientWidth);
      const h = Math.max(120, parent.clientHeight);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      canvas.width = cols;
      canvas.height = rows;
      imgData = ctx.createImageData(cols, rows);
    };

    let imgData: ImageData | null = null;

    // Indonesian Flag ("Merah Putih") Bayer-Dithered Wave RGB Palette
    const cRedDeep: [number, number, number] = [153, 27, 27];
    const cRedMid: [number, number, number] = [220, 38, 38];
    const cRedBright: [number, number, number] = [239, 68, 68];

    // White band ("Putih"): luminous snow-white on dark mode, crisp architectural pearl/silver-white on light mode
    const cWhiteCore: [number, number, number] = isDark ? [255, 255, 255] : [203, 213, 225];
    const cWhiteMid: [number, number, number] = isDark ? [226, 232, 240] : [148, 163, 184];
    const cWhiteSoft: [number, number, number] = isDark ? [148, 163, 184] : [226, 232, 240];

    const draw = (phase: number) => {
      if (!imgData || cols <= 0 || rows <= 0) return;
      const data = imgData.data;
      data.fill(0);

      const ptr = pointerRef.current;

      for (let gx = 0; gx < cols; gx++) {
        const nx = gx / cols;

        // Multi-octave organic flag-ripple waves
        const w1 = Math.sin(nx * 6.4 + phase * 0.62) * 0.14;
        const w2 = Math.sin(nx * 13.8 - phase * 0.85 + 1.0) * 0.085;
        const w3 = Math.cos(nx * 26.0 + phase * 1.15) * 0.045;
        const w4 = Math.sin(nx * 44.0 - phase * 0.65) * 0.022;

        // Subtle pointer ripple when hovering the header
        let ptrBoost = 0;
        if (ptr.active) {
          const dist = Math.abs(nx - ptr.x);
          if (dist < 0.18) {
            ptrBoost = Math.cos((dist / 0.18) * (Math.PI / 2)) * 0.1;
          }
        }

        // Flowing Merah -> Putih seam + trailing Putih wave fringe
        const redBoundary = 0.34 + w1 * 0.85 + w2 * 0.7 + w3 * 0.5 + ptrBoost * 0.65;
        const whiteBoundary = 0.62 + w1 + w2 + w3 + w4 + ptrBoost;
        const gx3 = gx & 3;
        const nx20 = nx * 20.0 + phase * 0.7;

        for (let gy = 0; gy < rows; gy++) {
          const ny = gy / rows;
          const micro = Math.sin(nx20 + ny * 8.5) * 0.035;
          const threshold = BAYER4[gy & 3][gx3];

          // 1. Upper Band: MERAH (Deep Crimson -> Vibrant Indonesian Red)
          const redDensity = Math.max(0, Math.min(1, (redBoundary + micro - ny) / 0.34));
          if (redDensity > threshold + 0.02) {
            const rgb =
              redDensity > 0.74 + (threshold - 0.5) * 0.24
                ? cRedDeep
                : redDensity > 0.38 + (threshold - 0.5) * 0.26
                  ? cRedMid
                  : cRedBright;
            const off = (gy * cols + gx) * 4;
            data[off] = rgb[0];
            data[off + 1] = rgb[1];
            data[off + 2] = rgb[2];
            data[off + 3] = 255;
            continue;
          }

          // 2. Lower Band: PUTIH (Crisp Rippling White/Pearl Dither beneath the Red wave)
          const whiteDensity = Math.max(0, Math.min(1, (whiteBoundary + micro - ny) / 0.36));
          if (whiteDensity > threshold + 0.04) {
            const rgb =
              whiteDensity > 0.68 + (threshold - 0.5) * 0.24
                ? cWhiteCore
                : whiteDensity > 0.34 + (threshold - 0.5) * 0.26
                  ? cWhiteMid
                  : cWhiteSoft;
            const off = (gy * cols + gx) * 4;
            data[off] = rgb[0];
            data[off + 1] = rgb[1];
            data[off + 2] = rgb[2];
            data[off + 3] = 255;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
    };

    resize();
    draw(t);

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onResize = () => {
      resize();
      draw(t);
    };

    if (prefersReduced) {
      window.addEventListener('resize', onResize, { passive: true });
      return () => window.removeEventListener('resize', onResize);
    }

    let isInView = true;
    let isDocVisible = typeof document === 'undefined' ? true : !document.hidden;

    const loop = (ts: number) => {
      if (!isInView || !isDocVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(loop);
      if (ts - lastTs < 65) return; // Smooth crisp ~15fps retro pixel motion
      lastTs = ts;
      t += 0.042;
      draw(t);
    };

    const syncRunning = () => {
      if (isInView && isDocVisible) {
        if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(loop);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisChange = () => {
      isDocVisible = !document.hidden;
      syncRunning();
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? true;
              syncRunning();
            },
            { rootMargin: '100px 0px' },
          )
        : null;
    io?.observe(canvas);

    syncRunning();
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      data-pixel-banner="true"
      aria-hidden="true"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / Math.max(1, rect.width),
          y: (e.clientY - rect.top) / Math.max(1, rect.height),
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="absolute inset-0 w-full h-full block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

/* ==========================================================================
   2. HIGH-DETAIL GEOGRAPHIC LAND MASK (Focused on Indonesian Archipelago + Asia/Pacific)
   ========================================================================== */
interface GeoShape {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot?: number; // radians
  kind?: 'id' | 'world';
}

// Tuned geographic ellipses giving unmistakable silhouettes of Sumatra, Java, Kalimantan,
// Sulawesi, Bali/Nusa Tenggara, Maluku, Papua + surrounding Asia/Australia/Global landmasses
const RAW_GEO_SHAPES: GeoShape[] = [
  // === INDONESIAN ARCHIPELAGO (High precision!) ===
  // Sumatra (NW -> SE elongated island)
  { cx: 100.8, cy: -0.2, rx: 6.4, ry: 2.1, rot: -0.78, kind: 'id' },
  // Java (elongated W -> E island, Tangerang on west end ~106.6E, -6.2S)
  { cx: 109.9, cy: -7.2, rx: 4.8, ry: 1.25, rot: -0.14, kind: 'id' },
  // Bali + Lombok + Sumbawa + Flores + Timor chain
  { cx: 117.2, cy: -8.5, rx: 2.8, ry: 0.85, rot: -0.05, kind: 'id' },
  { cx: 122.4, cy: -8.8, rx: 2.6, ry: 0.85, rot: -0.15, kind: 'id' },
  // Kalimantan / Borneo (distinctive broad island)
  { cx: 114.2, cy: 0.6, rx: 4.6, ry: 4.2, rot: 0.25, kind: 'id' },
  { cx: 116.8, cy: 4.5, rx: 2.4, ry: 2.0, rot: 0.4, kind: 'id' },
  // Sulawesi (K-shaped multi-peninsula silhouette!)
  { cx: 120.2, cy: -1.8, rx: 1.5, ry: 3.1, rot: 0.12, kind: 'id' },
  { cx: 122.4, cy: 0.8, rx: 2.8, ry: 0.9, rot: 0.2, kind: 'id' },
  { cx: 121.9, cy: -3.7, rx: 1.8, ry: 1.1, rot: -0.5, kind: 'id' },
  // Maluku / Halmahera & Seram
  { cx: 128.0, cy: 0.8, rx: 1.2, ry: 1.5, kind: 'id' },
  { cx: 129.4, cy: -3.2, rx: 1.8, ry: 0.8, kind: 'id' },
  // Papua (large eastern archipelago island)
  { cx: 136.5, cy: -4.2, rx: 5.5, ry: 2.8, rot: -0.22, kind: 'id' },
  { cx: 144.0, cy: -6.5, rx: 4.2, ry: 2.1, rot: -0.35, kind: 'world' },

  // === REGIONAL NEIGHBORS (SE Asia, East Asia, Australia) ===
  // Malay Peninsula & Thailand / Indochina
  { cx: 101.5, cy: 7.5, rx: 2.2, ry: 5.0, rot: -0.25, kind: 'world' },
  { cx: 103.5, cy: 15.5, rx: 5.5, ry: 5.2, rot: 0.1, kind: 'world' },
  // Philippines (Luzon + Mindanao)
  { cx: 121.5, cy: 15.0, rx: 1.7, ry: 3.4, rot: -0.1, kind: 'world' },
  { cx: 124.5, cy: 8.2, rx: 2.1, ry: 2.1, kind: 'world' },
  // Australia (clean landmark below Indonesia!)
  { cx: 134.5, cy: -25.0, rx: 16.5, ry: 9.8, rot: -0.1, kind: 'world' },
  { cx: 146.5, cy: -17.5, rx: 4.0, ry: 5.5, rot: -0.2, kind: 'world' },
  // China / East Asia / India / Eurasia
  { cx: 106.0, cy: 34.0, rx: 18.0, ry: 12.0, rot: 0.08, kind: 'world' },
  { cx: 79.0, cy: 21.0, rx: 7.5, ry: 10.5, rot: 0.05, kind: 'world' },
  { cx: 92.0, cy: 56.0, rx: 38.0, ry: 13.0, kind: 'world' },
  { cx: 138.0, cy: 36.5, rx: 2.8, ry: 5.2, rot: 0.45, kind: 'world' }, // Japan
  // Europe & Africa
  { cx: 18.0, cy: 50.0, rx: 18.0, ry: 10.0, kind: 'world' },
  { cx: 21.0, cy: 7.0, rx: 19.0, ry: 17.0, rot: -0.1, kind: 'world' },
  { cx: 26.0, cy: -16.0, rx: 11.5, ry: 14.5, kind: 'world' },
  { cx: 46.5, cy: -19.5, rx: 2.5, ry: 5.2, rot: 0.25, kind: 'world' }, // Madagascar
  // Americas
  { cx: -100.0, cy: 44.0, rx: 24.0, ry: 16.0, rot: -0.2, kind: 'world' },
  { cx: -86.0, cy: 17.0, rx: 8.0, ry: 5.0, rot: -0.5, kind: 'world' },
  { cx: -60.0, cy: -14.0, rx: 14.0, ry: 18.0, rot: 0.15, kind: 'world' },
  { cx: -68.0, cy: -38.0, rx: 6.5, ry: 14.0, rot: 0.1, kind: 'world' },
];

// Precompute rotation trig, inverse squared radii, and bounding boxes once at load for 10x faster sampling
const GEO_SHAPES = RAW_GEO_SHAPES.map((s) => {
  const cos = s.rot ? Math.cos(s.rot) : 1;
  const sin = s.rot ? Math.sin(s.rot) : 0;
  const maxR = Math.max(s.rx, s.ry) + 0.5;
  return {
    cx: s.cx,
    cy: s.cy,
    invRx2: 1 / (s.rx * s.rx),
    invRy2: 1 / (s.ry * s.ry),
    cos,
    sin,
    hasRot: Boolean(s.rot),
    maxR,
    code: (s.kind === 'id' ? 2 : 1) as 1 | 2,
  };
});

function sampleEarth(lon: number, lat: number): 0 | 1 | 2 | 3 {
  // Tangerang / West Java pin (~106.6E, -6.2S)
  const dLonTng = lon - 106.6;
  const dLatTng = lat + 6.2;
  if (dLonTng * dLonTng + dLatTng * dLatTng < 2.1) {
    return 3;
  }

  for (let i = 0; i < GEO_SHAPES.length; i++) {
    const s = GEO_SHAPES[i];
    const dy = lat - s.cy;
    if (dy > s.maxR || dy < -s.maxR) continue;
    let dx = lon - s.cx;
    if (dx > 180) dx -= 360;
    else if (dx < -180) dx += 360;
    if (dx > s.maxR || dx < -s.maxR) continue;

    let ux = dx;
    let uy = dy;
    if (s.hasRot) {
      ux = dx * s.cos - dy * s.sin;
      uy = dx * s.sin + dy * s.cos;
    }
    if (ux * ux * s.invRx2 + uy * uy * s.invRy2 <= 1.0) {
      return s.code;
    }
  }
  return 0;
}

/* ==========================================================================
   3. GIANT BAYER-DITHERED RISING PIXEL HORIZON GLOBE (Centered on Indonesia)
      With Pixel-Art Astronaut Tommy floating in orbit above Indonesia!
   ========================================================================== */
function AstronautTommySvg({ lang }: { lang: Lang }) {
  return (
    <svg
      viewBox="0 0 28 28"
      width="48"
      height="48"
      shapeRendering="crispEdges"
      data-astronaut-tommy="true"
      role="img"
      aria-label={lang === 'id' ? 'Tommy sang astronot di orbit' : 'Astronaut Tommy floating in orbit'}
      className="pixel-satellite select-none overflow-visible drop-shadow-[0_6px_14px_rgba(37,99,235,0.22)]"
    >
      {/* Tiny Twinkling Zero-G Stars around Astronaut Tommy */}
      <rect x="1" y="4" width="1" height="1" fill="#fbbf24" />
      <rect x="26" y="3" width="1" height="1" fill="#38bdf8" />
      <rect x="25" y="19" width="1" height="1" fill="#fbbf24" />

      {/* Oxygen Jetpack Backpack (behind Tommy's left shoulder) */}
      <rect x="4" y="15" width="4" height="7" fill="#475569" />
      <rect x="5" y="16" width="2" height="5" fill="#cbd5e1" />
      <rect x="5" y="16" width="2" height="1" fill="#ef4444" />
      {/* Tiny Blue Thruster Puff */}
      <rect x="4" y="22" width="2" height="1" fill="#38bdf8" />
      <rect x="3" y="23" width="1" height="1" fill="#bae6fd" />

      {/* Round Space Helmet Outer Glass Rim */}
      <rect x="9" y="1" width="10" height="1" fill="#1e293b" />
      <rect x="7" y="2" width="2" height="1" fill="#1e293b" />
      <rect x="19" y="2" width="2" height="1" fill="#1e293b" />
      <rect x="6" y="3" width="1" height="9" fill="#1e293b" />
      <rect x="21" y="3" width="1" height="9" fill="#1e293b" />
      <rect x="7" y="12" width="2" height="1" fill="#1e293b" />
      <rect x="19" y="12" width="2" height="1" fill="#1e293b" />

      {/* Translucent Glass Helmet Interior Backdrop */}
      <rect x="9" y="2" width="10" height="10" fill="#e0f2fe" />
      <rect x="7" y="3" width="14" height="9" fill="#e0f2fe" />

      {/* Tommy's Ginger Tabby Ears Inside Helmet */}
      <rect x="9" y="4" width="2" height="2" fill="#3a2a1f" />
      <rect x="10" y="5" width="1" height="1" fill="#f4a6b8" />
      <rect x="17" y="4" width="2" height="2" fill="#3a2a1f" />
      <rect x="17" y="5" width="1" height="1" fill="#f4a6b8" />

      {/* Tommy's Ginger & Cream Head Inside Helmet */}
      <rect x="9" y="6" width="10" height="5" fill="#f2a65a" />
      <rect x="12" y="6" width="1" height="2" fill="#d98334" />
      <rect x="15" y="6" width="1" height="2" fill="#d98334" />
      {/* Cream Blaze & Cheeks */}
      <rect x="13" y="6" width="2" height="5" fill="#fffaf2" />
      <rect x="10" y="10" width="2" height="1" fill="#fda4af" />
      <rect x="16" y="10" width="2" height="1" fill="#fda4af" />
      {/* Expressive Happy Eyes + Tiny Specular Catchlight */}
      <rect x="10" y="8" width="2" height="2" fill="#3a2a1f" />
      <rect x="10" y="8" width="1" height="1" fill="#ffffff" />
      <rect x="16" y="8" width="2" height="2" fill="#3a2a1f" />
      <rect x="16" y="8" width="1" height="1" fill="#ffffff" />
      {/* Pink Nose */}
      <rect x="13" y="9" width="2" height="1" fill="#f4a6b8" />

      {/* Crisp Glass Helmet Specular Reflection Arc (Top-Left) */}
      <rect x="8" y="3" width="3" height="1" fill="#ffffff" />
      <rect x="8" y="4" width="1" height="2" fill="#ffffff" />
      <rect x="19" y="10" width="1" height="2" fill="#bae6fd" />

      {/* Space Suit Metallic Neck Collar Ring */}
      <rect x="8" y="13" width="12" height="2" fill="#334155" />
      <rect x="9" y="13" width="10" height="1" fill="#94a3b8" />
      <rect x="13" y="13" width="2" height="1" fill="#ef4444" />

      {/* Crisp White Astronaut Suit Torso */}
      <rect x="8" y="15" width="12" height="8" fill="#1e293b" />
      <rect x="9" y="15" width="10" height="7" fill="#ffffff" />
      <rect x="9" y="20" width="10" height="2" fill="#e2e8f0" />

      {/* Tiny Merah-Putih Indonesian Flag Patch on Chest! */}
      <rect x="11" y="16" width="4" height="1" fill="#ef4444" />
      <rect x="11" y="17" width="4" height="1" fill="#f1f5f9" />
      <rect x="16" y="16" width="2" height="2" fill="#38bdf8" />

      {/* Waving Floating Space Arms */}
      <rect x="6" y="15" width="3" height="3" fill="#1e293b" />
      <rect x="7" y="16" width="2" height="1" fill="#ffffff" />
      {/* Right Arm Raised Waving Hi in Zero-G! */}
      <rect x="20" y="13" width="3" height="3" fill="#1e293b" />
      <rect x="20" y="14" width="2" height="1" fill="#ffffff" />
      <rect x="22" y="12" width="2" height="2" fill="#f2a65a" />

      {/* Little Floating Astronaut Boots */}
      <rect x="9" y="23" width="4" height="3" fill="#1e293b" />
      <rect x="10" y="23" width="2" height="2" fill="#cbd5e1" />
      <rect x="10" y="25" width="2" height="1" fill="#ef4444" />

      <rect x="15" y="23" width="4" height="3" fill="#1e293b" />
      <rect x="16" y="23" width="2" height="2" fill="#cbd5e1" />
      <rect x="16" y="25" width="2" height="1" fill="#ef4444" />
    </svg>
  );
}

export function IndonesiaHorizonGlobe({
  lang,
  isDark,
}: {
  lang: Lang;
  isDark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const CELL = 3; // Ultra-crisp 3px Bayer-dithered planet horizon
    const INDONESIA_LON = 117.5; // Frames Sumatra (95E) -> Java -> Kalimantan -> Sulawesi -> Papua (141E) cleanly edge-to-edge!
    const INDONESIA_TILT_DEG = 53.5; // Tilts equatorial Indonesia (-2deg lat) directly onto the rising sunlit dome crest!
    const RAD_TO_DEG = 180 / Math.PI;
    const tiltRad = (INDONESIA_TILT_DEG * Math.PI) / 180;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);

    let cols = 0;
    let rows = 0;
    let imgData: ImageData | null = null;
    let rotDeg = INDONESIA_LON;
    let tick = 0;
    let rafId = 0;
    let lastDraw = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(240, parent.clientWidth);
      const h = Math.max(150, parent.clientHeight);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      canvas.width = cols;
      canvas.height = rows;
      imgData = ctx.createImageData(cols, rows);
    };

    const drawHorizon = (lonCenter: number, pulseOn: boolean) => {
      if (!imgData || cols <= 0 || rows <= 0) return;
      const data = imgData.data;
      data.fill(0);

      const cx = cols * 0.5;
      // Giant rising dome: crest starts around ~18% from top, sweeping cleanly edge-to-edge
      const R = Math.max(cols * 0.66, rows * 2.15);
      const R2 = R * R;
      const invR = 1 / R;
      const cy = rows * 0.18 + R;
      const sideDenom = cols * 0.13;

      for (let py = 0; py < rows; py++) {
        // Gentle bottom fade so the globe melts softly into page bottom on tall screens
        const bottomFade = py > rows * 0.88 ? 1 - (py - rows * 0.88) / (rows * 0.14) : 1;
        const dy = py - cy;
        const dy2 = dy * dy;
        const ny = dy * invR;
        const bayerRow = BAYER4[py & 3];
        const rowOff = py * cols;

        for (let px = 0; px < cols; px++) {
          const dx = px - cx;
          const distSq = dx * dx + dy2;
          if (distSq > R2) continue;

          const bayer = bayerRow[px & 3];

          // Soft corner fade at far left & right horizon edges so it blends airily into the column
          const sideFade = Math.min(1, Math.min(px, cols - 1 - px) / sideDenom);
          if (sideFade * bottomFade < bayer * 0.82) continue;

          const dist = Math.sqrt(distSq);
          const nx = dx * invR;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const edgeRatio = dist * invR;
          const off = (rowOff + px) * 4;

          // Crisp limb horizon outline pixels (dark slate/blue stippled rim)
          if (edgeRatio > 0.985) {
            if (bayer < 0.72) {
              if (isDark) {
                data[off] = 56;
                data[off + 1] = 189;
                data[off + 2] = 248;
              } else {
                data[off] = 30;
                data[off + 1] = 58;
                data[off + 2] = 138;
              }
              data[off + 3] = 255;
            }
            continue;
          }

          // Rotate around X-axis so equatorial Indonesian archipelago sits dead-center on the visible dome
          const ry = ny * cosT + nz * sinT;
          const rz = -ny * sinT + nz * cosT;

          const lon =
            ((((lonCenter + Math.atan2(nx, Math.max(0.0001, rz)) * RAD_TO_DEG) % 360) + 540) %
              360) -
            180;
          const lat = -Math.asin(Math.max(-1, Math.min(1, ry))) * RAD_TO_DEG;

          const sample = sampleEarth(lon, lat);

          if (sample === 3) {
            // Tangerang / West Java pulsing Indonesian Red beacon
            data[off] = pulseOn ? 239 : 252;
            data[off + 1] = pulseOn ? 68 : 165;
            data[off + 2] = pulseOn ? 68 : 165;
            data[off + 3] = 255;
            continue;
          }

          const sunShade = Math.max(0, Math.min(1, nx * 0.5 + ny * 0.25 + (1 - nz) * 0.5 + 0.24));

          if (sample === 2 || sample === 1) {
            // Indonesian Archipelago & Landmasses sculpted cleanly out of the dithered blue sea!
            if (isDark) {
              const landDensity = sample === 2 ? 0.96 : 0.72;
              if (landDensity > bayer) {
                if (sample === 2) {
                  data[off] = 255;
                  data[off + 1] = 255;
                  data[off + 2] = 255;
                } else {
                  data[off] = 148;
                  data[off + 1] = 163;
                  data[off + 2] = 184;
                }
                data[off + 3] = 255;
              }
            } else {
              if (sample === 2) {
                data[off] = 255;
                data[off + 1] = 255;
                data[off + 2] = 255;
              } else if (sunShade > 0.7 && bayer < 0.25) {
                data[off] = 191;
                data[off + 1] = 219;
                data[off + 2] = 254;
              } else {
                data[off] = 248;
                data[off + 1] = 250;
                data[off + 2] = 252;
              }
              data[off + 3] = 255;
            }
            continue;
          }

          // Ocean: Bayer-dithered cerulean / cobalt sky-blue gradient
          const oceanIntensity = Math.max(
            0.22,
            Math.min(0.98, sunShade * 0.95 + (edgeRatio > 0.93 ? 0.22 : 0)),
          );
          if (oceanIntensity < bayer * 0.65) {
            if (!isDark) {
              data[off] = 239;
              data[off + 1] = 246;
              data[off + 2] = 255;
              data[off + 3] = 255;
            }
            continue;
          }

          if (isDark) {
            if (oceanIntensity > 0.76 + (bayer - 0.5) * 0.25) {
              data[off] = 29;
              data[off + 1] = 78;
              data[off + 2] = 216;
            } else if (oceanIntensity > 0.45 + (bayer - 0.5) * 0.25) {
              data[off] = 37;
              data[off + 1] = 99;
              data[off + 2] = 235;
            } else {
              data[off] = 96;
              data[off + 1] = 165;
              data[off + 2] = 250;
            }
          } else {
            if (oceanIntensity > 0.76 + (bayer - 0.5) * 0.22) {
              data[off] = 29;
              data[off + 1] = 78;
              data[off + 2] = 216;
            } else if (oceanIntensity > 0.46 + (bayer - 0.5) * 0.24) {
              data[off] = 59;
              data[off + 1] = 130;
              data[off + 2] = 246;
            } else if (oceanIntensity > 0.24 + (bayer - 0.5) * 0.24) {
              data[off] = 96;
              data[off + 1] = 165;
              data[off + 2] = 250;
            } else {
              data[off] = 191;
              data[off + 1] = 219;
              data[off + 2] = 254;
            }
          }
          data[off + 3] = 255;
        }
      }

      ctx.putImageData(imgData, 0, 0);
    };

    resize();
    drawHorizon(INDONESIA_LON, true);

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onResize = () => {
      resize();
      drawHorizon(rotDeg, true);
    };

    if (prefersReduced) {
      window.addEventListener('resize', onResize, { passive: true });
      return () => window.removeEventListener('resize', onResize);
    }

    let isInView = false;
    let isDocVisible = typeof document === 'undefined' ? true : !document.hidden;

    const loop = (ts: number) => {
      if (!isInView || !isDocVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(loop);
      if (ts - lastDraw < 95) return; // Smooth crisp ~10fps retro globe rotation
      lastDraw = ts;
      tick += 1;
      if (hoveredRef.current) {
        // Gently ease back to center Indonesia when hovering the globe
        const diff = ((INDONESIA_LON - rotDeg + 540) % 360) - 180;
        rotDeg += diff * 0.18;
      } else {
        rotDeg = (rotDeg + 0.85) % 360;
      }
      drawHorizon(rotDeg, tick % 8 < 5);
    };

    const syncRunning = () => {
      if (isInView && isDocVisible) {
        if (!rafId) {
          lastDraw = 0;
          rafId = requestAnimationFrame(loop);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisChange = () => {
      isDocVisible = !document.hidden;
      syncRunning();
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? false;
              syncRunning();
            },
            { rootMargin: '220px 0px' },
          )
        : null;

    if (io) {
      io.observe(canvas);
    } else {
      isInView = true;
      syncRunning();
    }

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [isDark]);

  return (
    <div
      data-indonesia-horizon-globe="true"
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className="relative w-full h-[180px] sm:h-[214px] mt-5 overflow-hidden select-none"
    >
      {/* Orbiting Pixel-Art Astronaut Tommy above upper-left horizon */}
      <div className="absolute top-[2px] left-[9%] sm:left-[14%] z-10 pointer-events-none">
        <AstronautTommySvg lang={lang} />
      </div>

      {/* Giant Bayer-Dithered Rising Planet Horizon Canvas */}
      <canvas
        ref={canvasRef}
        data-pixel-globe="indonesia"
        aria-label={
          lang === 'id'
            ? 'Animasi globe bumi piksel Indonesia'
            : 'Animated dithered pixel globe centered on Indonesia'
        }
        className="w-full h-full block"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Clean Minimalist Floating Location Pill over the Globe Horizon */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[18%] sm:bottom-[20%] z-10 flex justify-center px-3">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/82 dark:bg-neutral-950/76 backdrop-blur-md border border-neutral-900/10 dark:border-white/15 shadow-[0_8px_24px_-10px_rgba(37,99,235,0.28)] text-[11px] font-mono text-neutral-800 dark:text-neutral-100">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
          <span>Tangerang, Indonesia · UTC+7</span>
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. INLINE WAVING PIXEL INDONESIAN FLAG (Placed beside "Ravael" — NOT an emoji!)
   ========================================================================== */
export function InlineIndonesiaFlag() {
  const cols = [0, 1, 2, 3, 4, 5];
  return (
    <span
      data-inline-id-flag="true"
      title="Indonesia"
      className="inline-flex items-center align-baseline ml-1.5 mr-0.5 translate-y-[1px]"
    >
      <svg
        viewBox="0 0 18 14"
        width="20"
        height="15"
        shapeRendering="crispEdges"
        aria-label="Indonesia"
        className="overflow-visible block"
      >
        {/* Tiny Pixel Flagpole */}
        <rect x="1" y="1" width="1.5" height="12" className="fill-neutral-500 dark:fill-neutral-400" />
        <rect x="0.75" y="0.5" width="2" height="1.5" fill="#d97706" />

        {/* Waving 6-Column Pixel Merah Putih Cloth */}
        {cols.map((col) => {
          const x = 3 + col * 2;
          return (
            <g
              key={col}
              className="pixel-flag-col"
              style={{ animationDelay: `${col * 95}ms` }}
            >
              {/* Top border */}
              <rect x={x} y="1.5" width="2" height="0.8" fill="#b91c1c" />
              {/* Merah */}
              <rect x={x} y="2.3" width="2" height="3.7" fill={col % 2 === 1 ? '#dc2626' : '#ef4444'} />
              {/* Putih */}
              <rect x={x} y="6" width="2" height="3.7" fill={col % 2 === 1 ? '#f1f5f9' : '#ffffff'} />
              {/* Crisp hairline bottom edge so Putih stays visible on #FFFFFF light mode */}
              <rect x={x} y="9.7" width="2" height="0.8" className="fill-neutral-300 dark:fill-neutral-600" />
            </g>
          );
        })}
      </svg>
    </span>
  );
}

/* ==========================================================================
   5. INLINE PIXEL ICED COFFEE ICON (Footer Sign-Off Companion)
   ========================================================================== */
export function InlineIcedCoffee() {
  return (
    <svg
      viewBox="0 0 16 18"
      width="15"
      height="17"
      shapeRendering="crispEdges"
      data-inline-iced-coffee="true"
      aria-label="Iced Coffee"
      className="inline-block align-middle ml-1 -translate-y-[1.5px]"
    >
      {/* Straw */}
      <rect x="9" y="1" width="2" height="4" className="fill-neutral-700 dark:fill-neutral-300" />
      <rect x="10" y="0" width="2" height="2" className="fill-neutral-700 dark:fill-neutral-300" />
      {/* Dome Lid */}
      <rect x="4" y="4" width="8" height="1" className="fill-neutral-800 dark:fill-neutral-200" />
      <rect x="3" y="5" width="10" height="2" className="fill-neutral-200 dark:fill-neutral-700" />
      <rect x="2" y="6" width="12" height="1" className="fill-neutral-800 dark:fill-neutral-200" />
      {/* Cup Outline & Iced Coffee Fill */}
      <rect x="3" y="7" width="1" height="9" className="fill-neutral-800 dark:fill-neutral-200" />
      <rect x="12" y="7" width="1" height="9" className="fill-neutral-800 dark:fill-neutral-200" />
      <rect x="4" y="16" width="8" height="1" className="fill-neutral-800 dark:fill-neutral-200" />
      {/* Milk Cream Top Layer */}
      <rect x="4" y="7" width="8" height="3" fill="#fde68a" />
      {/* Rich Espresso Layer */}
      <rect x="4" y="10" width="8" height="6" fill="#92400e" />
      {/* Pixel Ice Cubes */}
      <rect x="5" y="8" width="2" height="2" fill="#ffffff" />
      <rect x="9" y="9" width="2" height="2" fill="#ffffff" fillOpacity="0.9" />
      <rect x="6" y="12" width="2" height="1" fill="#d97706" />
    </svg>
  );
}
