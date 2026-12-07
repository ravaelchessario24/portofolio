import React, { useEffect, useRef, useState } from 'react';
import { triggerHapticAndSound } from '../../lib/feedback';

export const dashedX = {
  backgroundImage:
    'repeating-linear-gradient(to right, rgba(120,120,120,0.42) 0 1px, transparent 1px 6px)',
} as const;

export const dashedY = {
  backgroundImage:
    'repeating-linear-gradient(to bottom, rgba(120,120,120,0.42) 0 1px, transparent 1px 6px)',
} as const;

/* ==========================================================================
   1. BANNER PARTICLES (Exact port from portfolio-main/src/components/BannerParticles.tsx)
   ========================================================================== */
const particleSettings = {
  minWind: 1.2,
  maxWind: 4.8,
  minSize: 6,
  maxSize: 18,
  emitterY: 0.2,
  emitterSpread: 0.9,
  gravity: 0.3,
  turbulence: 0.5,
  rotationSpeed: 0,
  tumbleStrength: 0.3,
  staticTilt: 0,
  particleCount: 56,
  direction: 1,
};

function createMoodSprites(mood: 'sparkles' | 'fireflies' | 'confetti'): HTMLCanvasElement[] {
  if (typeof document === 'undefined') return [];

  if (mood === 'fireflies') {
    const palettes = [
      { core: '#ffffff', glow: 'rgba(253, 224, 71, 0.92)', edge: 'rgba(250, 204, 21, 0)' },
      { core: '#fef9c3', glow: 'rgba(251, 191, 36, 0.85)', edge: 'rgba(245, 158, 11, 0)' },
      { core: '#e0f2fe', glow: 'rgba(125, 211, 252, 0.78)', edge: 'rgba(56, 189, 248, 0)' },
    ];
    return palettes.map(({ core, glow, edge }) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 28);
        g.addColorStop(0, core);
        g.addColorStop(0.32, glow);
        g.addColorStop(1, edge);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(32, 32, 28, 0, Math.PI * 2);
        ctx.fill();
      }
      return c;
    });
  }

  if (mood === 'confetti') {
    const colors = ['#fbbf24', '#38bdf8', '#fb7185', '#34d399', '#ffffff'];
    return colors.map((color) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(14, 22, 36, 20, 6);
        ctx.fill();
      }
      return c;
    });
  }

  // Default: crisp 4-point starlight sparkles
  const colors = ['#fef08a', '#ffffff', '#bae6fd'];
  return colors.map((color) => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(32, 6);
      ctx.quadraticCurveTo(34, 30, 58, 32);
      ctx.quadraticCurveTo(34, 34, 32, 58);
      ctx.quadraticCurveTo(30, 34, 6, 32);
      ctx.quadraticCurveTo(30, 30, 32, 6);
      ctx.fill();
    }
    return c;
  });
}

function rotateVector(x: number, y: number, z: number, ax: number, ay: number, az: number) {
  let cos = Math.cos(az);
  let sin = Math.sin(az);
  const x1 = x * cos - y * sin;
  const y1 = x * sin + y * cos;
  const z1 = z;

  cos = Math.cos(ay);
  sin = Math.sin(ay);
  const x2 = x1 * cos + z1 * sin;
  const y2 = y1;
  const z2 = -x1 * sin + z1 * cos;

  cos = Math.cos(ax);
  sin = Math.sin(ax);
  return {
    x: x2,
    y: y2 * cos - z2 * sin,
    z: y2 * sin + z2 * cos,
  };
}

export function BannerParticles({
  mood = 'sparkles',
}: {
  mood?: 'sparkles' | 'fireflies' | 'confetti';
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationFrameId = 0;
    let isUnmounted = false;
    let lastFrameTime = 0;

    const minSize = particleSettings.minSize;
    const maxSize = particleSettings.maxSize;
    const minWind = particleSettings.minWind;
    const maxWind = particleSettings.maxWind;
    const tiltRad = 0;

    const sprites = createMoodSprites(mood);
    if (!sprites.length) return;

    class Particle {
      x = 0;
      y = 0;
      width = 0;
      height = 0;
      windFactor = 0;
      vx = 0;
      vy = 0;
      waveOffset = 0;
      angleZ = 0;
      spinZ = 0;
      angleX = 0;
      angleY = 0;
      spinX = 0;
      spinY = 0;
      spriteIdx = 0;

      constructor(initOnScreen = false) {
        this.reset(initOnScreen);
      }

      reset(initOnScreen = false) {
        this.width = minSize + Math.random() * (maxSize - minSize);
        this.height = this.width;
        const centerY = height * particleSettings.emitterY;
        const spreadHeight = height * particleSettings.emitterSpread;
        const minY = centerY - spreadHeight / 2;
        const maxY = centerY + spreadHeight / 2;
        this.y = minY + Math.random() * (maxY - minY);

        if (initOnScreen) {
          this.x = Math.random() * width;
        } else {
          const entryDistance = Math.min(width * 0.12, 80);
          this.x = -this.width - Math.random() * entryDistance;
        }

        const sizeFactor = (this.width - minSize) / (maxSize - minSize || 1);
        this.windFactor = Math.max(0.1, Math.min(1, 1 - (sizeFactor * 0.5 + Math.random() * 0.5)));
        this.vx = 0;
        this.vy = 0;
        this.waveOffset = Math.random() * Math.PI * 2;
        this.angleZ = Math.random() * Math.PI * 2;
        this.spinZ = 0;
        this.angleX = 0;
        this.angleY = 0;
        this.spinX = (Math.random() - 0.5) * 0.1;
        this.spinY = (Math.random() - 0.5) * 0.1;
        this.spriteIdx = Math.floor(Math.random() * sprites.length);
      }

      update() {
        const targetSpeed = minWind + (maxWind - minWind) * this.windFactor;
        this.vx += (targetSpeed - this.vx) * 0.1;
        this.x += this.vx;

        const gravityMod = 1.5 - this.windFactor;
        this.vy += particleSettings.gravity * 0.05 * gravityMod;
        const wave = Math.sin(this.x * 0.01 + this.waveOffset);
        this.vy += wave * particleSettings.turbulence * 0.05;
        this.vy *= 0.98;
        this.y += this.vy;
        this.angleZ += this.spinZ + this.vx * 0.002;
        this.angleX += this.spinX * particleSettings.tumbleStrength;
        this.angleY += this.spinY * particleSettings.tumbleStrength;

        const buffer = 200;
        if (this.x > width + buffer || this.y > height + buffer || this.y < -buffer) {
          this.reset(false);
        }
      }

      draw() {
        const sprite = sprites[this.spriteIdx];
        if (!ctx || !sprite) return;
        const vecU = rotateVector(1, 0, 0, this.angleX, this.angleY + tiltRad, this.angleZ);
        const vecV = rotateVector(0, 1, 0, this.angleX, this.angleY + tiltRad, this.angleZ);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.transform(vecU.x, vecU.y, vecV.x, vecV.y, 0, 0);
        ctx.globalAlpha = mood === 'fireflies' ? 0.92 : mood === 'sparkles' ? 0.88 : 0.84;
        ctx.drawImage(sprite, -this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
      }
    }

    let particles: Particle[] = [];
    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        width = canvas.width = parent.clientWidth;
        height = canvas.height = parent.clientHeight;
      }
    };

    const initParticles = () => {
      particles = [];
      const count = Math.min(56, Math.max(32, Math.round((width * height) / 2500)));
      for (let i = 0; i < count; i++) {
        particles.push(new Particle(true));
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.update();
        p.draw();
      }
    };

    resize();
    initParticles();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      drawFrame();
      return;
    }

    const animate = (timestamp: number) => {
      if (isUnmounted) return;
      animationFrameId = requestAnimationFrame(animate);
      if (timestamp - lastFrameTime < 1000 / 30) return;
      lastFrameTime = timestamp;
      drawFrame();
    };
    animationFrameId = requestAnimationFrame(animate);
    window.addEventListener('resize', resize);

    return () => {
      isUnmounted = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [mood]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[4]"
    />
  );
}

/* ==========================================================================
   2. CURRENT TIME (Live WIB / Tangerang Clock with Dot Matrix Separator)
   ========================================================================== */
function TwoDots() {
  return (
    <div className="mx-0.5 sm:mx-1 flex flex-col gap-2 -translate-x-[2px] sm:-translate-x-[3px]">
      <div className="w-[2px] h-[2px] bg-zinc-400 dark:bg-zinc-500" />
      <div className="w-[2px] h-[2px] bg-zinc-400 dark:bg-zinc-500" />
    </div>
  );
}

export function CurrentTime({ variant = 'default' }: { variant?: 'default' | 'pill' }) {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isPill = variant === 'pill';

  if (!time) {
    return (
      <div
        className={
          isPill
            ? 'pointer-events-none select-none flex items-center opacity-0'
            : 'absolute top-2.5 right-3 sm:top-3 sm:right-4 z-[5] pointer-events-none select-none flex items-center opacity-0'
        }
      >
        <div
          className={
            isPill
              ? 'text-[15px] sm:text-[17px] tracking-[0.14em] text-white/90'
              : 'text-[20px] sm:text-[24px] tracking-[0.15em] text-zinc-200 dark:text-zinc-300'
          }
          style={{ fontFamily: 'var(--font-doto), monospace', fontWeight: 700 }}
        >
          00.00.00
        </div>
      </div>
    );
  }

  const hours = time.getHours().toString().padStart(2, '0');
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');

  if (isPill) {
    return (
      <div className="pointer-events-none select-none inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full bg-black/32 backdrop-blur-md border border-white/20 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.4)]">
        <div
          className="text-[15px] sm:text-[17px] tracking-[0.14em] flex items-center text-white/95 leading-none"
          style={{ fontFamily: 'var(--font-doto), monospace', fontWeight: 700 }}
        >
          <span>{hours}</span>
          <TwoDots />
          <span>{minutes}</span>
          <TwoDots />
          <span>{seconds}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute top-2.5 right-3 sm:top-3 sm:right-4 z-[5] pointer-events-none select-none flex items-center h-[24px]">
      <div
        className="text-[20px] sm:text-[24px] tracking-[0.15em] flex items-center text-white/85 dark:text-zinc-300 drop-shadow-sm h-full"
        style={{ fontFamily: 'var(--font-doto), monospace', fontWeight: 700 }}
      >
        <span>{hours}</span>
        <TwoDots />
        <span>{minutes}</span>
        <TwoDots />
        <span>{seconds}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. FOOTER BACKGROUND (Interactive Dot-Matrix Hover Spotlight)
   ========================================================================== */
export function FooterBackground({ children }: { children?: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current || !spotlightRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        if (!spotlightRef.current) return;
        const mask = `radial-gradient(250px circle at ${x}px ${y}px, black, transparent)`;
        spotlightRef.current.style.maskImage = mask;
        spotlightRef.current.style.webkitMaskImage = mask;
      });
    };

    const handleMouseEnter = () => {
      if (spotlightRef.current) spotlightRef.current.style.opacity = '0.28';
    };
    const handleMouseLeave = () => {
      if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseenter', handleMouseEnter);
      container.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      cancelAnimationFrame(frameId);
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseenter', handleMouseEnter);
        container.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden">
      <div
        className="absolute inset-0 w-full h-full text-zinc-400 dark:text-zinc-500 opacity-20 dark:opacity-[0.12] pointer-events-none transition-opacity duration-500"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          backgroundPosition: 'center',
          maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
        }}
      />
      <div
        ref={spotlightRef}
        className="absolute inset-0 w-full h-full text-zinc-600 dark:text-zinc-300 opacity-0 pointer-events-none transition-opacity duration-700 ease-in-out"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          backgroundPosition: 'center',
          maskImage: 'radial-gradient(250px circle at -1000px -1000px, black, transparent)',
          WebkitMaskImage: 'radial-gradient(250px circle at -1000px -1000px, black, transparent)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/* ==========================================================================
   4. SOFT PILL BUTTON & 3D FLIP COVER BUTTON
   ========================================================================== */
export function SoftPillButton({
  className = '',
  children,
  variant = 'secondary',
  as: Comp = 'button',
  ...props
}: {
  className?: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  as?: React.ElementType;
  [key: string]: unknown;
}) {
  const isPrimary = variant === 'primary';
  return (
    <Comp
      className={`group relative inline-block rounded-[6px] text-center px-3.5 py-1.5 text-[12px] font-medium tracking-tight transition-[transform] duration-200 active:scale-[0.99] cursor-pointer [backdrop-filter:blur(6px)] ${
        isPrimary
          ? 'text-neutral-50 dark:text-neutral-950'
          : 'text-neutral-900 dark:text-neutral-200'
      } ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-[6px] overflow-hidden transition-colors duration-200 ${
          isPrimary
            ? 'bg-[#18181b] group-hover:bg-[#27272a] dark:bg-white dark:group-hover:bg-neutral-100 border border-black/10 dark:border-white/10'
            : 'bg-white/90 dark:bg-[#18181b] group-hover:bg-neutral-100 group-hover:dark:bg-[#222226] border border-black/15 dark:border-white/15 group-hover:border-black/25 dark:group-hover:border-white/25'
        }`}
      />
      <span className="relative">{children}</span>
    </Comp>
  );
}

export function FlipCoverButton({
  href,
  label,
  coverLabel,
  subLabel,
  onClick,
}: {
  href?: string;
  label: string;
  coverLabel?: string;
  subLabel?: string;
  onClick?: () => void;
}) {
  const innerText = coverLabel || subLabel || label;
  const handleAction = () => {
    triggerHapticAndSound('tap');
    if (onClick) {
      onClick();
    } else if (href) {
      window.open(href, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="bp-flip-wrapper inline-block"
      onMouseEnter={() => triggerHapticAndSound('hover')}
    >
      <button type="button" onClick={handleAction} className="bp-flip-button">
        <span className="bp-flip-inner">
          <span className="bp-flip-text">{innerText}</span>
        </span>
        <span className="bp-flip-cover" aria-hidden="true">
          <span className="bp-flip-text">{label}</span>
        </span>
      </button>
    </div>
  );
}

/* ==========================================================================
   5. ARCHITECTURAL BLUEPRINT LOADER (Exact 1:1 Geometry Match to Screenshot & Video)
   ========================================================================== */
const hatchStyle: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 6px)',
};

const blueprintGridStyle: React.CSSProperties = {
  backgroundColor: '#2355B8',
  backgroundImage: `
    linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px),
    linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)
  `,
  backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
};

function BpTag({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-block px-1.5 py-[1px] bg-white text-[#1D47A0] font-mono text-[8.5px] sm:text-[9px] font-bold tracking-wider uppercase leading-tight select-none shadow-xs ${className}`}
    >
      {children}
    </span>
  );
}

export function PointText({ text }: { text: string }) {
  return <>{text}</>;
}

/* ==========================================================================
   BLUEPRINT LOADER (responsif)
   Kotak-kotak blueprint TIDAK lagi memakai ukuran tetap. Setiap elemen asli yang
   ditandai atribut data-bp="..." diukur lewat getBoundingClientRect(), lalu
   kerangkanya digambar tepat di atasnya. Hasilnya sejajar 1:1 di semua ukuran
   layar, dari ponsel kecil sampai monitor lebar.
   ========================================================================== */
type BpTagPos = 'inside' | 'center' | 'above' | 'above-right';

type BpBox = {
  key: string;
  tag: string;
  x: number;
  y: number;
  w: number;
  h: number;
  group: 1 | 2;
  strong?: boolean;
  dot?: boolean;
  round?: boolean;
  pill?: boolean;
  circle?: boolean;
  tagPos?: BpTagPos;
};

type BpLayout = {
  boxes: BpBox[];
  marginW: number;
  banner: { y: number; h: number; bottom: number } | null;
  heroEndY: number | null;
  indexAt: { x: number; y: number } | null;
};

type BpSpec = {
  tag: string;
  group: 1 | 2;
  strong?: boolean;
  dot?: boolean;
  round?: boolean;
  pill?: boolean;
  circle?: boolean;
  children?: boolean;
  tagPos?: BpTagPos;
};

const BP_SPEC: Record<string, BpSpec> = {
  banner: { tag: 'PIXEL HEADER · ID', group: 1, tagPos: 'center' },
  clock: { tag: 'CLOCK · WIB', group: 1, pill: true },
  controls: { tag: 'CONTROLS', group: 1, pill: true },
  avatar: { tag: 'AVATAR', group: 1, circle: true, strong: true },
  cat: { tag: 'PET · TOMMY', group: 1, round: true, tagPos: 'above' },
  'left-rail': { tag: 'RULER · VIBES', group: 1, round: true, tagPos: 'above-right' },
  loc: { tag: 'LOC', group: 1 },
  title: { tag: 'HEADLINE', group: 1 },
  tagline: { tag: 'ROLE · SWIPE', group: 2 },
  bio: { tag: 'BIO', group: 2 },
  bullet: { tag: 'BULLET', group: 2, dot: true },
  cta: { tag: 'CTA', group: 2, strong: true, pill: true, children: true },
  pills: { tag: 'SOCIAL', group: 2, round: true, children: true },
  navitem: { tag: 'NAV', group: 1 },
  wave: { tag: 'SAY HI', group: 2, pill: true },
  mobilenav: { tag: 'NAV PILL', group: 1, strong: true, pill: true },
  searchorb: { tag: 'FIND', group: 1, strong: true, circle: true },
  section: { tag: 'SECTION', group: 2 },
  card: { tag: 'CARD', group: 2, round: true },
};

function measureBlueprint(): BpLayout {
  const vh = window.innerHeight;
  const boxes: BpBox[] = [];
  const counters: Record<string, number> = {};

  const push = (key: string, el: Element, tag: string) => {
    const spec = BP_SPEC[key];
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > vh) return;
    boxes.push({
      key: `${key}-${boxes.length}`,
      tag,
      x: r.left,
      y: r.top,
      w: r.width,
      h: r.height,
      group: spec.group,
      strong: spec.strong,
      dot: spec.dot,
      round: spec.round,
      pill: spec.pill,
      circle: spec.circle,
      tagPos: spec.tagPos,
    });
  };

  document.querySelectorAll<HTMLElement>('[data-bp]').forEach((el) => {
    const key = el.dataset.bp || '';
    const spec = BP_SPEC[key];
    if (!spec) return;
    if (spec.children) {
      Array.from(el.children).forEach((child) => {
        counters[key] = (counters[key] || 0) + 1;
        push(key, child, `${spec.tag} 0${counters[key]}`);
      });
      return;
    }
    if (key === 'navitem') {
      push(key, el, (el.textContent || '').trim() || spec.tag);
      return;
    }
    if (key === 'bullet' || key === 'section' || key === 'card') {
      counters[key] = (counters[key] || 0) + 1;
      const num = String(counters[key]).padStart(2, '0');
      push(key, el, `${spec.tag} ${num}`);
      return;
    }
    push(key, el, spec.tag);
  });

  const rectOf = (k: string) => {
    const el = document.querySelector<HTMLElement>(`[data-bp="${k}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width < 4 || r.height < 1 ? null : r;
  };
  const col = rectOf('column');
  const banner = rectOf('banner');
  const heroEnd = rectOf('hero-end');
  const index = rectOf('index');

  return {
    boxes,
    marginW: col ? col.left : 0,
    banner: banner ? { y: banner.top, h: banner.height, bottom: banner.bottom } : null,
    heroEndY: heroEnd ? heroEnd.top : null,
    indexAt: index ? { x: index.left, y: index.top } : null,
  };
}

export function BlueprintLoader() {
  // phase 0: blue CAD grid + column guidelines
  // phase 1: pixel header, circular avatar, Tommy pet, left ruler/vibes, INDEX & mobile split dock traced 1:1
  // phase 2: kinetic role headline, bio, pill CTAs, social links, Say Hi & cards traced 1:1
  // phase 3: overlay becomes semi-transparent over live page (1:1 aligned)
  // phase 4: top-to-bottom wipe reveal
  // phase 5: unmounted
  const [phase, setPhase] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [layout, setLayout] = useState<BpLayout | null>(null);
  const done = phase === 5;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase(5);
      return;
    }

    const t1 = window.setTimeout(() => setPhase(1), 120);
    const t2 = window.setTimeout(() => setPhase(2), 520);
    const t3 = window.setTimeout(() => setPhase(3), 1150);
    const t4 = window.setTimeout(() => setPhase(4), 1580);
    const t5 = window.setTimeout(() => setPhase(5), 2320);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, []);

  // Re-measure on resize, scroll, font load, or layout height shifts
  useEffect(() => {
    if (done) return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setLayout(measureBlueprint()));
    };
    run();
    window.addEventListener('resize', run);
    window.addEventListener('scroll', run, { passive: true });
    const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
    fonts?.ready?.then(run);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(run) : null;
    const col = document.querySelector('[data-bp="column"]');
    if (col && ro) ro.observe(col);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', run);
      window.removeEventListener('scroll', run);
      ro?.disconnect();
    };
  }, [done]);

  if (done) return null;

  const L = layout;

  return (
    <div
      data-blueprint-loader="true"
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden select-none"
      style={{
        ...blueprintGridStyle,
        backgroundColor: phase >= 3 ? 'rgba(35, 85, 184, 0.78)' : '#2355B8',
        clipPath: phase === 4 ? 'inset(100% 0 0 0)' : 'inset(0% 0 0 0)',
        transition:
          'clip-path 720ms cubic-bezier(0.65, 0, 0.35, 1), background-color 360ms ease',
      }}
    >
      {/* Top wipe scanline */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]" />

      {/* Vertical Blueprint Column Lines matching PortfolioApp breakpoints */}
      <div className="absolute top-0 bottom-0 left-2.5 sm:left-4 md:left-[15%] lg:left-[18%] xl:left-[26%] w-[1px] bg-white/50" />
      <div className="absolute top-0 bottom-0 right-2.5 sm:right-4 md:right-[15%] lg:right-[18%] xl:right-[26%] w-[1px] bg-white/50" />

      {/* Full-width horizontal datum lines matching below Pixel Header & below Hero */}
      {L?.banner && (
        <div
          className="absolute left-0 right-0 h-[1px] bg-white/50"
          style={{ top: L.banner.bottom }}
        />
      )}
      {L?.heroEndY != null && (
        <div
          className="absolute left-0 right-0 h-[1px] bg-white/50"
          style={{ top: L.heroEndY }}
        />
      )}

      {/* Left-margin CAD dimension callout anchored cleanly beside Pixel Header (no overlap with RULER·VIBES) */}
      {L && L.banner && L.marginW >= 96 && (
        <div
          className="absolute flex flex-col items-end justify-center pr-2 font-mono text-[9px] text-white/75 transition-opacity duration-300"
          style={{
            left: 0,
            width: L.marginW - 4,
            top: L.banner.y,
            height: L.banner.h,
            opacity: phase >= 1 ? 1 : 0,
          }}
        >
          <span>┬ {Math.round(L.banner.h)}px</span>
          <span className="my-1 h-10 w-[1px] bg-white/35 mr-2" />
          <span>┴ PIXEL HEADER</span>
        </div>
      )}

      {/* INDEX label above right desktop navigation */}
      {L?.indexAt && (
        <div
          className="absolute transition-opacity duration-300"
          style={{ left: L.indexAt.x, top: L.indexAt.y, opacity: phase >= 1 ? 1 : 0 }}
        >
          <BpTag>INDEX</BpTag>
        </div>
      )}

      {/* CAD Wireframe Boxes measured 1:1 from live redesigned DOM */}
      {L?.boxes.map((b, i) => {
        const shown = b.group === 1 ? phase >= 1 : phase >= 2;
        const isExternalTag = b.tagPos === 'above' || b.tagPos === 'above-right';
        const showTag = !b.circle && (isExternalTag || (b.w >= 56 && b.h >= 12));
        const showSize = !b.circle && b.w >= 120 && b.h >= 30;
        const isSolidDock = b.pill || b.circle;
        return (
          <div
            key={b.key}
            className={`absolute box-border ${
              b.strong ? 'border-2 border-white' : 'border border-white/75'
            }`}
            style={{
              ...hatchStyle,
              ...(isSolidDock
                ? {
                    backgroundColor: phase >= 3 ? 'rgba(29, 71, 160, 0.92)' : '#1D47A0',
                    zIndex: b.circle && b.tag === 'AVATAR' ? 25 : 20,
                  }
                : {}),
              left: b.x,
              top: b.y,
              width: b.w,
              height: b.h,
              borderRadius: b.circle || b.pill ? 9999 : b.round ? 8 : 0,
              opacity: shown ? 1 : 0,
              transform: shown ? 'translateY(0)' : 'translateY(6px)',
              transition: 'opacity 300ms ease, transform 300ms ease',
              transitionDelay: shown ? `${Math.min(i, 10) * 30}ms` : '0ms',
            }}
          >
            {/* Subtle CAD Center Crosshairs + Centered Label for Circular Elements (Avatar & Mobile Search Orb) */}
            {b.circle && (
              <>
                <span className="absolute left-1/2 top-1.5 bottom-1.5 w-[1px] -translate-x-1/2 bg-white/35" />
                <span className="absolute top-1/2 left-1.5 right-1.5 h-[1px] -translate-y-1/2 bg-white/35" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <BpTag>{b.tag}</BpTag>
                </span>
              </>
            )}
            {b.dot && (
              <span className="absolute -left-3 top-2 w-1.5 h-1.5 rounded-full bg-white/80" />
            )}
            {showTag && (
              <div
                className={
                  b.tagPos === 'center'
                    ? 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap'
                    : b.tagPos === 'above'
                    ? 'absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap'
                    : b.tagPos === 'above-right'
                    ? 'absolute -top-4 right-0 whitespace-nowrap'
                    : `absolute top-0.5 max-w-full overflow-hidden ${
                        b.pill ? 'left-3.5' : 'left-0.5'
                      }`
                }
              >
                <BpTag>{b.tag}</BpTag>
              </div>
            )}
            {showSize && (
              <span
                className={`absolute bottom-0.5 font-mono text-[8px] text-white/85 ${
                  b.pill ? 'right-3.5' : 'right-1'
                }`}
              >
                {Math.round(b.w)} × {Math.round(b.h)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
