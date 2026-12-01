import type { MemoryItem, MemoryMood } from './blueprintData';

interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

// 1-sample silent PCM WAV used once inside a user gesture to unlock mobile <audio> playback
const SILENT_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const TARGET_VOLUME = 0.78;
const ATTACK_RAMP_MS = 75;

export class MemoriesAudioEngine {
  // Single dedicated native HTMLAudioElement (prevents mobile WebAudio ring-buffer residue & overlap)
  private player: HTMLAudioElement | null = null;
  private unlocked = false;
  private activeMemory: MemoryItem | null = null;
  private playGen = 0;
  private rampRaf = 0;
  private warmedUrls = new Set<string>();
  private failedIds = new Set<string>();

  // Optional WebAudio context used strictly for procedural lo-fi synth fallback
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private synthBus: GainNode | null = null;
  private synthTimer: number | null = null;
  private synthMood: MemoryMood | null = null;
  private synthStep = 0;
  private synthNextTime = 0;
  private noiseBuffer: AudioBuffer | null = null;

  private paused = false;
  private withBase: (p: string) => string;

  constructor(withBase: (p: string) => string) {
    this.withBase = withBase;
  }

  private resolveAudioUrl(audioPath: string): string {
    return this.withBase(audioPath.replace(/^\//, ''));
  }

  private ensurePlayer(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (this.player) return this.player;

    const el = new Audio();
    el.loop = true;
    el.preload = 'auto';
    el.muted = true;
    el.volume = 0;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');

    el.addEventListener('playing', () => {
      if (!this.activeMemory || this.paused) {
        el.muted = true;
        el.pause();
        return;
      }
      el.muted = false;
      this.rampVolumeToTarget();
    });

    el.addEventListener('error', () => {
      // Ignore synthetic error fired when clearing src via removeAttribute('src')
      if (!this.activeMemory || !el.getAttribute('src')) return;
      const failedMem = this.activeMemory;
      this.failedIds.add(failedMem.id);
      this.hardResetPlayer();
      this.initSynthContext();
      this.startSynth(failedMem.mood);
    });

    this.player = el;
    return el;
  }

  private cancelRamp(): void {
    if (this.rampRaf) {
      window.cancelAnimationFrame(this.rampRaf);
      this.rampRaf = 0;
    }
  }

  private rampVolumeToTarget(): void {
    const el = this.player;
    if (!el) return;
    this.cancelRamp();
    const start = performance.now();
    const startVol = 0.22;
    try {
      el.volume = startVol;
    } catch {}

    const step = (now: number) => {
      if (!this.player || this.paused || !this.activeMemory) {
        this.rampRaf = 0;
        return;
      }
      const t = Math.min(1, (now - start) / ATTACK_RAMP_MS);
      try {
        this.player.volume = startVol + (TARGET_VOLUME - startVol) * t;
      } catch {}
      if (t < 1) {
        this.rampRaf = window.requestAnimationFrame(step);
      } else {
        this.rampRaf = 0;
      }
    };
    this.rampRaf = window.requestAnimationFrame(step);
  }

  // Completely halts playback and optionally flushes src so mobile decoder buffer keeps zero leftover tail
  private hardResetPlayer(clearSrc = true): void {
    this.cancelRamp();
    const el = this.player;
    if (!el) return;
    el.muted = true;
    try {
      el.volume = 0;
    } catch {}
    el.pause();
    try {
      el.currentTime = 0;
    } catch {}
    if (clearSrc && el.hasAttribute('src')) {
      el.removeAttribute('src');
      el.load();
    }
  }

  // Call synchronously inside a user tap/click (e.g., opening Memories folder) to bless mobile <audio>
  public init(): void {
    if (typeof window === 'undefined') return;
    const el = this.ensurePlayer();
    if (!el || this.unlocked) return;

    this.unlocked = true;
    // Only prime with silent WAV if nothing is currently playing
    if (!this.activeMemory) {
      el.muted = true;
      el.src = SILENT_WAV_URI;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!this.activeMemory) {
            el.pause();
            el.removeAttribute('src');
            el.load();
          }
        }).catch(() => {
          this.unlocked = false;
        });
      }
    }
  }

  // Speculatively pre-warms a card's MP3 in browser HTTP cache on hover/pointerdown before drop
  public warmHint(memory: MemoryItem): void {
    if (typeof document === 'undefined' || !memory.audio || memory.synthOnly) return;
    const url = this.resolveAudioUrl(memory.audio);
    if (this.warmedUrls.has(url)) return;
    this.warmedUrls.add(url);

    try {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'audio';
      link.href = url;
      document.head.appendChild(link);
    } catch {}
  }

  private initSynthContext(): void {
    if (typeof window === 'undefined') return;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.58;

    const comp = ctx.createDynamicsCompressor();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;

    master.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);

    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.05));
    const nBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = nBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = Math.random() * 2 - 1;
    }

    this.ctx = ctx;
    this.master = master;
    this.analyser = analyser;
    this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.noiseBuffer = nBuf;
  }

  private hz(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private voice(
    dest: AudioNode,
    freq: number,
    t: number,
    dur: number,
    type: OscillatorType,
    gainPeak: number,
    cutoff: number,
    attack = 0.012,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gn = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.value = freq;
    lp.type = 'lowpass';
    lp.frequency.value = cutoff;

    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(gainPeak, t + attack);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(lp);
    lp.connect(gn);
    gn.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private kick(dest: AudioNode, t: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gn = this.ctx.createGain();
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    gn.gain.setValueAtTime(0.48, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(gn);
    gn.connect(dest);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  private hat(dest: AudioNode, t: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    const hp = this.ctx.createBiquadFilter();
    const gn = this.ctx.createGain();
    src.buffer = this.noiseBuffer;
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    gn.gain.setValueAtTime(0.055, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(hp);
    hp.connect(gn);
    gn.connect(dest);
    src.start(t);
  }

  private scheduleSynthStep(stepIndex: number, t: number): void {
    if (!this.synthBus || !this.synthMood) return;
    const eighth = 60 / this.synthMood.bpm / 2;
    const prog = this.synthMood.prog;
    const chord = prog[Math.floor(stepIndex / 16) % prog.length];

    if (stepIndex % 16 === 0) {
      for (const note of chord) {
        this.voice(this.synthBus, this.hz(note - 12), t, eighth * 16, 'triangle', 0.07, 1400, 0.55);
        this.voice(
          this.synthBus,
          this.hz(note) * 1.003,
          t,
          eighth * 16,
          'sawtooth',
          0.024,
          900,
          0.75,
        );
      }
      this.voice(this.synthBus, this.hz(chord[0] - 24), t, eighth * 8, 'sine', 0.22, 400, 0.02);
    }

    const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];
    const arpNote = chord[arpPattern[stepIndex % 8] % chord.length];
    this.voice(this.synthBus, this.hz(arpNote + 12), t, eighth * 1.6, 'sine', 0.068, 3000);

    if (stepIndex % 8 === 0 || stepIndex % 8 === 5) {
      this.kick(this.synthBus, t);
    }
    if (stepIndex % 2 === 1) {
      this.hat(this.synthBus, t);
    }
  }

  private tickSynth = (): void => {
    if (!this.ctx || !this.synthMood || this.paused) return;
    while (this.synthNextTime < this.ctx.currentTime + 0.15) {
      this.scheduleSynthStep(this.synthStep++, this.synthNextTime);
      this.synthNextTime += 60 / this.synthMood.bpm / 2;
    }
  };

  private startSynth(mood: MemoryMood): void {
    if (!this.ctx || !this.master) return;
    this.synthMood = mood;
    this.synthStep = 0;
    this.synthNextTime = this.ctx.currentTime + 0.04;

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 0.18);
    bus.connect(this.master);
    this.synthBus = bus;

    this.synthTimer = window.setInterval(this.tickSynth, 25);
    this.tickSynth();
  }

  private fadeOutSynth(fadeSec: number): void {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    this.synthMood = null;

    if (this.synthBus && this.ctx) {
      const oldBus = this.synthBus;
      this.synthBus = null;
      const now = this.ctx.currentTime;
      oldBus.gain.cancelScheduledValues(now);
      oldBus.gain.setValueAtTime(Math.max(0.0001, oldBus.gain.value), now);
      oldBus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      window.setTimeout(() => {
        try {
          oldBus.disconnect();
        } catch {}
      }, Math.ceil((fadeSec + 0.08) * 1000));
    }
  }

  public play(memory: MemoryItem): void {
    const gen = ++this.playGen;
    this.paused = false;
    this.fadeOutSynth(0.12);
    this.hardResetPlayer(false);
    this.activeMemory = memory;

    if (memory.audio && !memory.synthOnly && !this.failedIds.has(memory.id)) {
      const el = this.ensurePlayer();
      if (el) {
        const url = this.resolveAudioUrl(memory.audio);
        el.muted = true;
        try {
          el.volume = 0;
        } catch {}
        el.src = url;
        el.load();

        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              // Stale play resolved after user already switched cards or closed the board
              if (gen !== this.playGen || this.paused) {
                if (gen !== this.playGen) return;
                el.muted = true;
                el.pause();
                return;
              }
              this.unlocked = true;
              el.muted = false;
              this.rampVolumeToTarget();
            })
            .catch(() => {
              if (gen !== this.playGen) return;
              // AbortError happens naturally when switching tracks fast; only fallback on real load failure
              if (el.error) {
                this.failedIds.add(memory.id);
                this.hardResetPlayer();
                this.initSynthContext();
                this.startSynth(memory.mood);
              }
            });
        }
        return;
      }
    }

    this.initSynthContext();
    this.startSynth(memory.mood);
  }

  public stop(quick = false): void {
    this.playGen += 1;
    this.activeMemory = null;
    this.paused = false;
    this.fadeOutSynth(quick ? 0.1 : 0.2);
    this.hardResetPlayer();
  }

  public toggle(): boolean {
    if (!this.activeMemory && !this.synthBus) return false;
    this.paused = !this.paused;

    if (this.synthBus && this.ctx) {
      const now = this.ctx.currentTime;
      this.synthBus.gain.cancelScheduledValues(now);
      this.synthBus.gain.setValueAtTime(this.synthBus.gain.value, now);
      this.synthBus.gain.linearRampToValueAtTime(this.paused ? 0.0001 : 1, now + 0.16);
      if (!this.paused) {
        this.synthNextTime = now + 0.04;
      }
    }

    const el = this.player;
    if (el && this.activeMemory && el.getAttribute('src')) {
      if (this.paused) {
        this.cancelRamp();
        el.muted = true;
        el.pause();
      } else {
        const gen = this.playGen;
        el.muted = false;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (gen === this.playGen && !this.paused) {
              el.muted = false;
              this.rampVolumeToTarget();
            }
          }).catch(() => {});
        }
      }
    }

    return !this.paused;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  private mediaBeatSample(): { level: number; bins: [number, number, number, number] } | null {
    const el = this.player;
    if (!el || !this.activeMemory || this.paused || el.paused || el.ended) return null;

    const t = el.currentTime || performance.now() / 1000;
    const bpm = this.activeMemory.mood?.bpm || 82;
    const beat = (t * bpm) / 60;
    const phase = beat % 1;
    const kickEnv = Math.pow(1 - phase, 2.4);
    const groove = 0.5 + 0.5 * Math.sin(beat * Math.PI * 2);

    const b0 = Math.min(1, 0.26 + kickEnv * 0.68);
    const b1 = Math.min(1, 0.22 + (0.5 + 0.5 * Math.sin(beat * 4.1 + 0.7)) * 0.58 + kickEnv * 0.18);
    const b2 = Math.min(1, 0.18 + (0.5 + 0.5 * Math.sin(beat * 6.3 + 1.9)) * 0.56 + groove * 0.14);
    const b3 = Math.min(1, 0.14 + (0.5 + 0.5 * Math.sin(beat * 8.7 + 3.1)) * 0.52);
    const level = Math.min(1, 0.24 + kickEnv * 0.44 + groove * 0.12);

    return { level, bins: [b0, b1, b2, b3] };
  }

  public level(): number {
    if (this.paused) return 0;
    const media = this.mediaBeatSample();
    if (media) return media.level;

    if (!this.analyser || !this.freqData || !this.synthBus) return 0;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    for (let i = 1; i < 12; i++) {
      sum += this.freqData[i];
    }
    return sum / (11 * 255);
  }

  public bins(): [number, number, number, number] {
    if (this.paused) return [0, 0, 0, 0];
    const media = this.mediaBeatSample();
    if (media) return media.bins;

    if (!this.analyser || !this.freqData || !this.synthBus) return [0, 0, 0, 0];
    return [
      this.freqData[3] / 255,
      this.freqData[8] / 255,
      this.freqData[16] / 255,
      this.freqData[30] / 255,
    ];
  }

  public destroy(): void {
    this.stop(true);
    this.player = null;
    this.unlocked = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.master = null;
    this.analyser = null;
    this.freqData = null;
  }
}
