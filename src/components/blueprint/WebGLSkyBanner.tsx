import React, { useEffect, useRef, useState } from 'react';

interface WebGLSkyBannerProps {
  isDark: boolean;
  className?: string;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uNight; // 0.0 = day, 1.0 = night

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 6; i++) {
    v += amp * noise(p);
    p = ROT * p * 2.04 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

// Starfield layer with gentle per-star twinkle
float starLayer(vec2 uv, float scale, float threshold, float time) {
  vec2 gv = uv * scale;
  vec2 id = floor(gv);
  vec2 f = fract(gv) - 0.5;
  float r = hash21(id);
  if (r < threshold) return 0.0;
  vec2 offset = vec2(hash21(id + 13.7), hash21(id + 71.3)) - 0.5;
  float d = length(f - offset * 0.62);
  float twinkle = 0.6 + 0.4 * sin(time * (1.4 + r * 2.4) + r * 42.0);
  float core = smoothstep(0.095, 0.015, d);
  return core * twinkle * smoothstep(threshold, 1.0, r);
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Overhead perspective sky projection so clouds thin & recede softly toward the horizon
  float horizonLift = mix(1.0, 1.55, 1.0 - uv.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.15) * horizonLift;

  // Slow organic drift + domain warping for silky, smoky cirrus wisps
  float t = uTime * 0.045;
  vec2 drift1 = vec2(t * 1.15, t * 0.28);
  vec2 drift2 = vec2(-t * 0.55, t * 0.42);

  vec2 q = vec2(
    fbm(p * 1.35 + drift1),
    fbm(p * 1.35 + vec2(5.2, 1.3) + drift2)
  );

  vec2 r = vec2(
    fbm(p * 1.85 + 1.55 * q + vec2(1.7, 9.2) + drift1 * 0.75),
    fbm(p * 1.85 + 1.55 * q + vec2(8.3, 2.8) - drift2 * 0.65)
  );

  float rawCloud = fbm(p * 1.45 + 1.45 * r + drift1 * 0.45);
  float fineWisp = fbm(p * 3.8 + 1.2 * q + drift1 * 1.2);

  // Diagonal sweep composition matching soft atmospheric cloud veil
  float sweepBias = smoothstep(-0.35, 0.85, (1.0 - uv.y) * 0.72 + (1.0 - uv.x) * 0.38);
  float density = smoothstep(0.32, 0.82, rawCloud * 0.78 + fineWisp * 0.22 + sweepBias * 0.24);
  float ridge = smoothstep(0.46, 0.90, rawCloud + fineWisp * 0.25);

  // Day sky gradient: deep royal cobalt zenith -> luminous airy blue horizon
  vec3 dayZenith = vec3(0.043, 0.145, 0.475);
  vec3 dayMid = vec3(0.115, 0.295, 0.765);
  vec3 dayHorizon = vec3(0.345, 0.525, 0.905);
  vec3 daySky = mix(dayHorizon, dayMid, smoothstep(0.0, 0.58, uv.y));
  daySky = mix(daySky, dayZenith, smoothstep(0.42, 1.0, uv.y));

  // Night sky gradient: deep indigo-navy zenith -> calm moonlit slate horizon
  vec3 nightZenith = vec3(0.018, 0.042, 0.135);
  vec3 nightMid = vec3(0.055, 0.105, 0.265);
  vec3 nightHorizon = vec3(0.115, 0.175, 0.345);
  vec3 nightSky = mix(nightHorizon, nightMid, smoothstep(0.0, 0.56, uv.y));
  nightSky = mix(nightSky, nightZenith, smoothstep(0.38, 1.0, uv.y));

  vec3 skyCol = mix(daySky, nightSky, uNight);

  // Stars visible in upper clear sky at night (softly dimmed behind clouds)
  if (uNight > 0.01) {
    vec2 starUv = vec2(uv.x * aspect, uv.y);
    float s1 = starLayer(starUv, 26.0, 0.945, uTime);
    float s2 = starLayer(starUv + 4.3, 48.0, 0.962, uTime * 1.25);
    float starMask = smoothstep(0.22, 0.72, uv.y) * (1.0 - density * 0.78);
    vec3 starTint = mix(vec3(0.84, 0.90, 1.0), vec3(1.0, 0.96, 0.88), hash21(floor(starUv * 26.0)));
    skyCol += starTint * (s1 * 0.92 + s2 * 0.58) * starMask * uNight;
  }

  // Cloud coloration: silky white-blue sunlit clouds by day, moonlit grey-blue wisps by night
  vec3 dayCloudBase = vec3(0.68, 0.79, 0.96);
  vec3 dayCloudLit = vec3(0.92, 0.95, 1.00);
  vec3 dayCloud = mix(dayCloudBase, dayCloudLit, ridge * 0.78 + (1.0 - uv.y) * 0.18);

  vec3 nightCloudBase = vec3(0.145, 0.215, 0.385);
  vec3 nightCloudLit = vec3(0.305, 0.385, 0.565);
  vec3 nightCloud = mix(nightCloudBase, nightCloudLit, ridge * 0.75);

  vec3 cloudCol = mix(dayCloud, nightCloud, uNight);
  float cloudAlpha = density * mix(0.68, 0.56, uNight);

  vec3 col = mix(skyCol, cloudCol, cloudAlpha);

  // Subtle organic film grain (prevents banding, adds photographic depth)
  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 17.3)) - 0.5) * 0.022;
  col = clamp(col + grain, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Original WebGL2 atmospheric sky banner:
 * - Deep cobalt daytime sky with soft smoky drifting clouds in Light Mode
 * - Smooth ~1s ease into a starry moonlit indigo night sky in Dark Mode
 * - Capped at 30fps, pauses off-screen via IntersectionObserver, respects prefers-reduced-motion
 */
export function WebGLSkyBanner({ isDark, className = '' }: WebGLSkyBannerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetNightRef = useRef<number>(isDark ? 1 : 0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    targetNightRef.current = isDark ? 1 : 0;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(prog);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uNight = gl.getUniformLocation(prog, 'uNight');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let nightMix = targetNightRef.current;
    let elapsed = 4.2; // Curated initial cloud composition
    let isVisible = true;
    let rafId = 0;
    let lastDrawTs = 0;
    let lastFrameTs = performance.now();
    const FRAME_INTERVAL = 1000 / 30;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextW = Math.max(2, Math.round(parent.clientWidth * dpr));
      const nextH = Math.max(2, Math.round(parent.clientHeight * dpr));
      if (nextW !== width || nextH !== height) {
        width = nextW;
        height = nextH;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const drawFrame = () => {
      if (width <= 0 || height <= 0) return;
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uNight, nightMix);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    resize();
    drawFrame();
    setReady(true);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      resize();
      drawFrame();
    }) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            isVisible = Boolean(entries[0]?.isIntersecting);
            if (isVisible && !rafId && !prefersReduced) {
              lastFrameTs = performance.now();
              rafId = requestAnimationFrame(tick);
            }
          },
          { threshold: 0.01 },
        )
      : null;
    if (io) io.observe(canvas);

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible && Math.abs(nightMix - targetNightRef.current) < 0.002) {
        return;
      }

      const dt = Math.min(0.1, (now - lastFrameTs) / 1000);
      lastFrameTs = now;

      // Smooth ~1s ease between day and night when theme switches
      const target = targetNightRef.current;
      const diff = target - nightMix;
      if (Math.abs(diff) > 0.001) {
        nightMix += diff * Math.min(1, dt * 3.8);
      } else {
        nightMix = target;
      }

      if (!prefersReduced) {
        elapsed += dt;
      }

      if (now - lastDrawTs >= FRAME_INTERVAL || Math.abs(diff) > 0.001) {
        lastDrawTs = now;
        drawFrame();
      }

      if (!prefersReduced || Math.abs(target - nightMix) > 0.001) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    // Also wake transition loop on theme change even when reduced motion is enabled
    const themeCheck = prefersReduced
      ? window.setInterval(() => {
          if (Math.abs(nightMix - targetNightRef.current) > 0.001) {
            nightMix = targetNightRef.current;
            drawFrame();
          }
        }, 120)
      : 0;

    return () => {
      cancelAnimationFrame(rafId);
      if (themeCheck) window.clearInterval(themeCheck);
      ro?.disconnect();
      io?.disconnect();
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      data-sky-mode={isDark ? 'night' : 'day'}
      className={`relative w-full h-full overflow-hidden rounded-[20px] select-none bg-gradient-to-b from-[#0f2e8f] via-[#1c48c8] to-[#5d89eb] dark:from-[#050c24] dark:via-[#0c1a4a] dark:to-[#1d2d59] ring-1 ring-inset ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_14px_34px_-22px_rgba(0,0,0,0.34)] ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full block transition-opacity duration-500 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
