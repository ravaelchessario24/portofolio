// Minimalist Tactile Web Audio Synthesizer & Haptic Suite
// Tuned for crisp, balanced audibility on both laptop/phone speakers and earbuds

export const feedbackState = {
  enabled: true,
};

export function isSoundEnabled(): boolean {
  return feedbackState.enabled;
}

export function setSoundEnabled(val: boolean): void {
  feedbackState.enabled = val;
}

export type SoundVariant =
  | 'tap'
  | 'hover'
  | 'expand'
  | 'collapse'
  | 'switch'
  | 'theme-light'
  | 'theme-dark'
  | 'copy'
  | 'grass'
  | 'flip';

let audioCtx: AudioContext | null = null;
let masterOut: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let clickNoiseBuffer: AudioBuffer | null = null;
let iosSwitchLabel: HTMLLabelElement | null = null;
let lastGrassSoundAt = 0;
let lastHoverSoundAt = 0;

function ensureIosSwitch(): HTMLLabelElement | null {
  if (typeof document === 'undefined') return null;
  if (!iosSwitchLabel) {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.appendChild(input);
    document.body.appendChild(label);
    iosSwitchLabel = label;
  }
  return iosSwitchLabel;
}

function getAudioEngine(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
    // Soft master limiter so rapid interactions stay crisp and never clip on speakers or earbuds
    const limiter = audioCtx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-10, audioCtx.currentTime);
    limiter.knee.setValueAtTime(12, audioCtx.currentTime);
    limiter.ratio.setValueAtTime(6, audioCtx.currentTime);
    limiter.attack.setValueAtTime(0.002, audioCtx.currentTime);
    limiter.release.setValueAtTime(0.08, audioCtx.currentTime);
    limiter.connect(audioCtx.destination);
    masterOut = limiter;
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return { ctx: audioCtx, out: masterOut || audioCtx.destination };
}

function getSoftNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Pink-ish smoothed noise for organic grass rustle
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
  }
  noiseBuffer = buffer;
  return buffer;
}

function getClickTransientBuffer(ctx: AudioContext): AudioBuffer {
  if (clickNoiseBuffer && clickNoiseBuffer.sampleRate === ctx.sampleRate) {
    return clickNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const env = Math.pow(1 - i / length, 2.2);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  clickNoiseBuffer = buffer;
  return buffer;
}

export function triggerHapticAndSound(variant: SoundVariant = 'tap'): void {
  if (!feedbackState.enabled || typeof window === 'undefined') return;

  const nowMs = performance.now();
  if (variant === 'grass') {
    if (nowMs - lastGrassSoundAt < 75) return;
    lastGrassSoundAt = nowMs;
  } else if (variant === 'hover') {
    if (nowMs - lastHoverSoundAt < 55) return;
    lastHoverSoundAt = nowMs;
  }

  // 1. Tactile Haptic on direct interactions (skip on passive hover/grass movement)
  if (variant !== 'hover' && variant !== 'grass') {
    try {
      const navWithActivation = navigator as Navigator & {
        userActivation?: { hasBeenActive?: boolean };
      };
      const hasGesture = navWithActivation.userActivation
        ? Boolean(navWithActivation.userActivation.hasBeenActive)
        : true;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        if (hasGesture) {
          navigator.vibrate(
            variant === 'copy' ||
              variant === 'switch' ||
              variant === 'theme-light' ||
              variant === 'theme-dark'
              ? 12
              : 8,
          );
        }
      } else if (hasGesture) {
        const sw = ensureIosSwitch();
        sw?.click();
      }
    } catch {}
  }

  // 2. Synthesized Speaker-Clear Organic Audio
  try {
    const engine = getAudioEngine();
    if (!engine) return;
    const { ctx, out } = engine;
    const now = ctx.currentTime;

    if (variant === 'grass') {
      const src = ctx.createBufferSource();
      src.buffer = getSoftNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      const centerFreq = 1200 + Math.random() * 600;
      filter.frequency.setValueAtTime(centerFreq, now);
      filter.frequency.exponentialRampToValueAtTime(centerFreq * 1.22, now + 0.085);
      filter.Q.setValueAtTime(2.6, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      src.start(now);
      src.stop(now + 0.1);
      return;
    }

    if (variant === 'hover') {
      // Crisp, delicate mid-range micro-tick audible on laptop speakers yet gentle on earbuds
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.024);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.0025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.032);
      return;
    }

    if (variant === 'expand' || variant === 'collapse') {
      // Warm speaker-clear two-note wooden marimba interval (C5 <-> F5)
      const f1 = variant === 'expand' ? 523.25 : 698.46;
      const f2 = variant === 'expand' ? 698.46 : 523.25;

      [f1, f2].forEach((freq, idx) => {
        const t0 = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t0 + 0.1);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.24, t0 + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.115);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.125);
      });
      return;
    }

    if (variant === 'theme-light') {
      // Bright sunrise ascending Cmaj9 celesta melody (C5 -> E5 -> G5 -> B5 -> D6)
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, idx) => {
        const t0 = now + idx * 0.062;
        const dur = idx === notes.length - 1 ? 0.36 : 0.22;

        // Warm pure sine fundamental
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(idx === notes.length - 1 ? 0.22 : 0.18, t0 + 0.009);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

        // Airy bell overtone (+1 octave shimmer)
        const shimmer = ctx.createOscillator();
        const shimmerGain = ctx.createGain();
        shimmer.type = 'triangle';
        shimmer.frequency.setValueAtTime(freq * 2, t0);

        shimmerGain.gain.setValueAtTime(0.0001, t0);
        shimmerGain.gain.linearRampToValueAtTime(0.045, t0 + 0.006);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.65);

        osc.connect(gain);
        gain.connect(out);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(out);

        osc.start(t0);
        shimmer.start(t0);
        osc.stop(t0 + dur + 0.02);
        shimmer.stop(t0 + dur * 0.7);
      });
      return;
    }

    if (variant === 'theme-dark') {
      // Calm moonlit descending Dmaj7 lullaby melody (A5 -> F#5 -> D5 -> B4 -> A4)
      const notes = [880.0, 739.99, 587.33, 493.88, 440.0];
      notes.forEach((freq, idx) => {
        const t0 = now + idx * 0.072;
        const dur = idx === notes.length - 1 ? 0.42 : 0.25;

        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1650, t0);
        filter.frequency.exponentialRampToValueAtTime(720, t0 + dur);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(idx === notes.length - 1 ? 0.22 : 0.17, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

        // Subtle warm sub-sine tail on final resting note
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + dur + 0.03);

        if (idx === notes.length - 1) {
          const pad = ctx.createOscillator();
          const padGain = ctx.createGain();
          pad.type = 'sine';
          pad.frequency.setValueAtTime(293.66, t0); // D4 warm grounding root
          padGain.gain.setValueAtTime(0.0001, t0);
          padGain.gain.linearRampToValueAtTime(0.11, t0 + 0.03);
          padGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.44);
          pad.connect(padGain);
          padGain.connect(out);
          pad.start(t0);
          pad.stop(t0 + 0.46);
        }
      });
      return;
    }

    if (variant === 'switch') {
      // Crystalline two-tone toggle chime (D5 -> A5)
      [587.33, 880.0].forEach((freq, idx) => {
        const t0 = now + idx * 0.048;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.26, t0 + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.125);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.135);
      });
      return;
    }

    if (variant === 'copy') {
      // Crisp major triad chime (D5 + F#5 + A5)
      [587.33, 739.99, 880.0].forEach((freq, idx) => {
        const t0 = now + idx * 0.032;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.22, t0 + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.17);
      });
      return;
    }

    // Default 'tap' / 'flip': crisp tactile wooden-mechanical click tuned for speaker & earbud clarity
    const duration = 0.062;

    // 1. Mid-band tactile body (520Hz -> 220Hz — well above laptop/phone speaker bass roll-off)
    const oscFund = ctx.createOscillator();
    const gainFund = ctx.createGain();
    oscFund.type = 'sine';
    oscFund.frequency.setValueAtTime(variant === 'flip' ? 620 : 520, now);
    oscFund.frequency.exponentialRampToValueAtTime(variant === 'flip' ? 280 : 220, now + duration);

    gainFund.gain.setValueAtTime(0.0001, now);
    gainFund.gain.linearRampToValueAtTime(0.36, now + 0.003);
    gainFund.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.015);

    // 2. Crisp harmonic snap (1220Hz -> 680Hz triangle) for clear articulation on built-in speakers
    const oscHarm = ctx.createOscillator();
    const gainHarm = ctx.createGain();
    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(variant === 'flip' ? 1420 : 1220, now);
    oscHarm.frequency.exponentialRampToValueAtTime(680, now + 0.032);

    gainHarm.gain.setValueAtTime(0.0001, now);
    gainHarm.gain.linearRampToValueAtTime(0.2, now + 0.002);
    gainHarm.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    // 3. Micro filtered noise transient (~2.2kHz, 12ms) for natural physical keycap/tactile feel
    const transientSrc = ctx.createBufferSource();
    transientSrc.buffer = getClickTransientBuffer(ctx);
    const transientFilter = ctx.createBiquadFilter();
    transientFilter.type = 'bandpass';
    transientFilter.frequency.setValueAtTime(2200, now);
    transientFilter.Q.setValueAtTime(1.8, now);
    const transientGain = ctx.createGain();
    transientGain.gain.setValueAtTime(0.22, now);
    transientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    oscFund.connect(gainFund);
    gainFund.connect(out);
    oscHarm.connect(gainHarm);
    gainHarm.connect(out);
    transientSrc.connect(transientFilter);
    transientFilter.connect(transientGain);
    transientGain.connect(out);

    oscFund.start(now);
    oscHarm.start(now);
    transientSrc.start(now);
    oscFund.stop(now + duration + 0.02);
    oscHarm.stop(now + 0.045);
    transientSrc.stop(now + 0.02);
  } catch {}
}
