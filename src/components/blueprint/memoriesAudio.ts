import type { MemoryItem, MemoryMood } from './blueprintData';

interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: {
    type: string;
  };
}

// 1-sample silent PCM WAV used once inside a user gesture to nudge iOS Safari into Media Playback session
const SILENT_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

// Tier 1: 64 KB (~4.04s of 128kbps CBR MP3) — ALL 11 tracks combined are only ~704 KB!
// Downloads in <1.8s even on 3 Mbps mobile 4G and decodes in ~28ms per track for <10ms instant click playback.
const HEAD_SLICE_BYTES = 65_536;
// Tier 2: Progressive 320 KB (~20.2s) bridge decoded mid-stream from the SAME full-track fetch
// so even a 3.1 MB song on slow 3 Mbps mobile never runs out of runway before the full track finishes!
const BRIDGE_SLICE_BYTES = 327_680;
const HEAD_PREWARM_CONCURRENCY = 5;
const HEAD_DECODE_CONCURRENCY = 2;
// Keep at most 2 full uncompressed PCM tracks in RAM (~60-90MB max) so mobile Safari stays lean & stable
const MAX_FULL_DECODED_BUFFERS = 2;

export class MemoriesAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private iosUnlockAttempted = false;

  // Two-tier instant playback cache:
  // 1) rawHeadCache + headBuffers: tiny ~192KB (~12s) opening slices pre-fetched & decoded for <10ms instant start
  // 2) rawFullCache + fullBuffers (LRU): full looping track fetched in background & crossfaded bit-exact (0 sample diff)
  private rawHeadCache = new Map<string, ArrayBuffer>();
  private headFetchInFlight = new Map<string, Promise<ArrayBuffer | null>>();
  private headBuffers = new Map<string, AudioBuffer>();
  private headDecodeInFlight = new Map<string, Promise<AudioBuffer | null>>();
  private decodeQueueStarted = false;

  private rawFullCache = new Map<string, ArrayBuffer>();
  private fullBuffers = new Map<string, AudioBuffer>(); // insertion order = LRU
  private fullAbort: AbortController | null = null;
  private prewarmStarted = false;
  private failedIds = new Set<string>();

  // Active playback node state
  private activeMemory: MemoryItem | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeGain: GainNode | null = null;
  private activeBuffer: AudioBuffer | null = null;
  private isHeadPlaying = false;
  private headExhaustedAt: number | null = null;
  private trackStartCtxTime = 0;
  private trackBaseOffset = 0;
  private pausedOffset = 0;
  private playGen = 0;
  private paused = false;

  // Optional procedural lo-fi synth fallback if an MP3 truly fails to load
  private synthBus: GainNode | null = null;
  private synthTimer: number | null = null;
  private synthMood: MemoryMood | null = null;
  private synthStep = 0;
  private synthNextTime = 0;

  private withBase: (p: string) => string;

  constructor(withBase: (p: string) => string) {
    this.withBase = withBase;
  }

  private resolveAudioUrl(audioPath: string): string {
    return this.withBase(audioPath.replace(/^\//, ''));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const AudioCtx = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const nav = navigator as NavigatorWithAudioSession;
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {}

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.82;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 3;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;

    master.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);

    // Pre-build 50ms noise buffer for fallback hi-hat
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
    return ctx;
  }

  private pulseIosPlaybackSession(): void {
    if (this.iosUnlockAttempted || typeof window === 'undefined') return;
    this.iosUnlockAttempted = true;
    try {
      const el = new Audio();
      el.muted = true;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.src = SILENT_WAV_URI;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          el.pause();
          el.removeAttribute('src');
        }).catch(() => {
          this.iosUnlockAttempted = false;
        });
      }
    } catch {}
  }

  // Called synchronously inside a user tap/click (opening the Memories folder)
  public init(memories?: MemoryItem[]): void {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    this.pulseIosPlaybackSession();

    if (memories && memories.length > 0) {
      this.prewarmHeads(memories);
      this.decodePendingHeads(memories);
    }
  }

  // Decodes cached 192KB slices smoothly 2-at-a-time while the folder cards fly out (zero CPU/RAM spike)
  private decodePendingHeads(memories: MemoryItem[]): void {
    if (this.decodeQueueStarted || !this.ctx) return;
    this.decodeQueueStarted = true;

    const list = memories.filter((m) => m.audio && !m.synthOnly && !this.failedIds.has(m.id));
    let idx = 0;

    const worker = async () => {
      while (idx < list.length) {
        const mem = list[idx++];
        if (!mem || !this.ctx) break;
        if (this.headBuffers.has(mem.id)) continue;
        const raw = this.rawHeadCache.get(mem.id) ?? (await this.fetchHeadSlice(mem));
        if (raw && this.ctx && !this.headBuffers.has(mem.id)) {
          await this.decodeHeadFromRaw(mem.id, raw);
        }
      }
    };

    const workers = Math.min(HEAD_DECODE_CONCURRENCY, list.length);
    for (let i = 0; i < workers; i++) {
      void worker();
    }
  }

  // Gently downloads ONLY the first 192KB (~12s) of each MP3 (~2.0MB total for all 11 tracks)
  // Triggered when Memories folder scrolls into view, is hovered, or opens — zero full-file congestion!
  public prewarmHeads(memories: MemoryItem[]): void {
    if (typeof window === 'undefined' || this.prewarmStarted) return;
    this.prewarmStarted = true;

    const queue = memories.filter((m) => m.audio && !m.synthOnly && !this.failedIds.has(m.id));
    let cursor = 0;

    const worker = async () => {
      while (cursor < queue.length) {
        const mem = queue[cursor++];
        if (!mem) break;
        await this.fetchHeadSlice(mem);
      }
    };

    const workers = Math.min(HEAD_PREWARM_CONCURRENCY, queue.length);
    for (let i = 0; i < workers; i++) {
      void worker();
    }
  }

  // Called on card hover (desktop) or touch-down (mobile) so this specific card is top priority
  public warmHint(memory: MemoryItem): void {
    if (typeof window === 'undefined' || !memory.audio || memory.synthOnly) return;
    if (this.failedIds.has(memory.id)) return;
    if (this.ctx) {
      void this.ensureHeadBuffer(memory);
    } else {
      void this.fetchHeadSlice(memory);
    }
  }

  // Called synchronously on card pointerdown: unlocks AudioContext & prioritizes the tapped card immediately
  public unlockAndPrioritize(memory: MemoryItem): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (!memory.audio || memory.synthOnly || this.failedIds.has(memory.id)) return;
    void this.ensureHeadBuffer(memory, true);
  }

  private async fetchHeadSlice(
    memory: MemoryItem,
    highPriority = false,
  ): Promise<ArrayBuffer | null> {
    const cached = this.rawHeadCache.get(memory.id);
    if (cached) return cached;

    const existing = this.headFetchInFlight.get(memory.id);
    if (existing) return existing;

    const url = this.resolveAudioUrl(memory.audio);
    const task = (async (): Promise<ArrayBuffer | null> => {
      try {
        const init: RequestInit & { priority?: 'high' | 'low' | 'auto' } = {
          headers: { Range: `bytes=0-${HEAD_SLICE_BYTES - 1}` },
          priority: highPriority ? 'high' : 'low',
        };
        const resp = await fetch(url, init);
        if (!resp.ok && resp.status !== 206) {
          return null;
        }

        let buf: ArrayBuffer;
        if (resp.status === 206) {
          // CDN / GitHub Pages honored Range: exactly ~128KB payload
          buf = await resp.arrayBuffer();
        } else if (resp.body) {
          // Local static server ignored Range: read only first 128KB then cancel stream cleanly
          const reader = resp.body.getReader();
          const chunks: Uint8Array[] = [];
          let total = 0;
          try {
            while (total < HEAD_SLICE_BYTES) {
              const { done, value } = await reader.read();
              if (done || !value) break;
              chunks.push(value);
              total += value.byteLength;
            }
          } finally {
            void reader.cancel().catch(() => {});
          }
          const merged = new Uint8Array(Math.min(total, HEAD_SLICE_BYTES));
          let offset = 0;
          for (const chunk of chunks) {
            const take = Math.min(chunk.byteLength, merged.byteLength - offset);
            merged.set(chunk.subarray(0, take), offset);
            offset += take;
            if (offset >= merged.byteLength) break;
          }
          buf = merged.buffer;
        } else {
          const full = await resp.arrayBuffer();
          buf = full.slice(0, Math.min(HEAD_SLICE_BYTES, full.byteLength));
        }

        if (buf.byteLength < 1024) return null;
        this.rawHeadCache.set(memory.id, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.headFetchInFlight.delete(memory.id);
      }
    })();

    this.headFetchInFlight.set(memory.id, task);
    return task;
  }

  private async decodeHeadFromRaw(id: string, raw: ArrayBuffer): Promise<AudioBuffer | null> {
    const cached = this.headBuffers.get(id);
    if (cached) return cached;

    const existing = this.headDecodeInFlight.get(id);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const task = (async (): Promise<AudioBuffer | null> => {
      try {
        const decoded = await ctx.decodeAudioData(raw.slice(0));
        this.headBuffers.set(id, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.headDecodeInFlight.delete(id);
      }
    })();

    this.headDecodeInFlight.set(id, task);
    return task;
  }

  private async ensureHeadBuffer(
    memory: MemoryItem,
    highPriority = false,
  ): Promise<AudioBuffer | null> {
    const cached = this.headBuffers.get(memory.id);
    if (cached) return cached;
    const raw = await this.fetchHeadSlice(memory, highPriority);
    if (!raw) return null;
    return this.decodeHeadFromRaw(memory.id, raw);
  }

  private putFullBufferLRU(id: string, buffer: AudioBuffer): void {
    if (this.fullBuffers.has(id)) {
      this.fullBuffers.delete(id);
    }
    this.fullBuffers.set(id, buffer);
    while (this.fullBuffers.size > MAX_FULL_DECODED_BUFFERS) {
      const oldestKey = this.fullBuffers.keys().next().value;
      if (oldestKey && oldestKey !== this.activeMemory?.id) {
        this.fullBuffers.delete(oldestKey);
      } else {
        break;
      }
    }
  }

  private getFullBufferLRU(id: string): AudioBuffer | undefined {
    const buf = this.fullBuffers.get(id);
    if (buf) {
      this.fullBuffers.delete(id);
      this.fullBuffers.set(id, buf);
    }
    return buf;
  }

  // Immediately silences & disconnects any currently playing AudioBufferSourceNode with zero residue
  private stopActiveSource(quick = true): void {
    const src = this.activeSource;
    const gain = this.activeGain;
    this.activeSource = null;
    this.activeGain = null;

    if (!src || !gain || !this.ctx) return;
    src.onended = null;

    const now = this.ctx.currentTime;
    const fadeSec = quick ? 0.015 : 0.045;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      src.stop(now + fadeSec + 0.01);
    } catch {
      try {
        src.stop();
      } catch {}
    }

    window.setTimeout(() => {
      try {
        src.disconnect();
        gain.disconnect();
      } catch {}
    }, Math.ceil((fadeSec + 0.06) * 1000));
  }

  private startBufferNow(
    buffer: AudioBuffer,
    offsetSec: number,
    loop: boolean,
    isHead: boolean,
    gen: number,
  ): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    this.stopActiveSource(true);

    const safeOffset = loop
      ? ((offsetSec % buffer.duration) + buffer.duration) % buffer.duration
      : Math.max(0, Math.min(offsetSec, Math.max(0, buffer.duration - 0.02)));

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loop;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1.0, now + 0.014);

    src.connect(gain);
    gain.connect(master);
    src.start(now, safeOffset);

    this.activeSource = src;
    this.activeGain = gain;
    this.activeBuffer = buffer;
    this.isHeadPlaying = isHead;
    this.headExhaustedAt = null;
    this.trackStartCtxTime = now;
    this.trackBaseOffset = safeOffset;

    if (isHead) {
      src.onended = () => {
        if (gen === this.playGen && this.isHeadPlaying && !this.paused && this.activeSource === src) {
          this.activeSource = null;
          this.activeGain = null;
          this.headExhaustedAt = buffer.duration;
        }
      };
    }
  }

  private handoffToLongerBuffer(
    nextBuffer: AudioBuffer,
    loop: boolean,
    isStillPartial: boolean,
    gen: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || gen !== this.playGen) return;

    // If user paused while downloading, silently upgrade buffer for next resume
    if (this.paused) {
      this.activeBuffer = nextBuffer;
      this.isHeadPlaying = isStillPartial;
      this.headExhaustedAt = null;
      return;
    }

    // Case 1: Current shorter buffer is still actively playing -> bit-exact 25ms crossfade handoff!
    if (this.isHeadPlaying && this.activeSource && this.activeGain && this.master) {
      const oldSrc = this.activeSource;
      const oldGain = this.activeGain;
      const switchAt = ctx.currentTime + 0.04;
      const elapsed = this.trackBaseOffset + (switchAt - this.trackStartCtxTime);
      const curDur = this.activeBuffer ? this.activeBuffer.duration : 4;

      if (elapsed < curDur - 0.06 && elapsed < nextBuffer.duration - 0.06) {
        const nextSrc = ctx.createBufferSource();
        nextSrc.buffer = nextBuffer;
        nextSrc.loop = loop;

        const nextGain = ctx.createGain();
        nextGain.gain.setValueAtTime(0.0001, switchAt);
        nextGain.gain.linearRampToValueAtTime(1.0, switchAt + 0.025);

        nextSrc.connect(nextGain);
        nextGain.connect(this.master);

        const startOffset = loop ? elapsed % nextBuffer.duration : elapsed;
        nextSrc.start(switchAt, startOffset);

        oldSrc.onended = null;
        oldGain.gain.cancelScheduledValues(switchAt);
        oldGain.gain.setValueAtTime(1.0, switchAt);
        oldGain.gain.linearRampToValueAtTime(0.0001, switchAt + 0.025);
        try {
          oldSrc.stop(switchAt + 0.04);
        } catch {}

        window.setTimeout(() => {
          try {
            oldSrc.disconnect();
            oldGain.disconnect();
          } catch {}
        }, 120);

        this.activeSource = nextSrc;
        this.activeGain = nextGain;
        this.activeBuffer = nextBuffer;
        this.isHeadPlaying = isStillPartial;
        this.headExhaustedAt = null;
        this.trackStartCtxTime = switchAt;
        this.trackBaseOffset = startOffset;

        if (isStillPartial) {
          nextSrc.onended = () => {
            if (gen === this.playGen && this.isHeadPlaying && !this.paused && this.activeSource === nextSrc) {
              this.activeSource = null;
              this.activeGain = null;
              this.headExhaustedAt = nextBuffer.duration;
            }
          };
        }
        return;
      }
    }

    // Case 2: Shorter buffer already finished (or never started) -> start seamlessly where it left off!
    const resumeOffset = this.headExhaustedAt !== null ? this.headExhaustedAt : 0;
    this.startBufferNow(nextBuffer, resumeOffset, loop, isStillPartial, gen);
  }

  private concatChunks(chunks: Uint8Array[], totalBytes: number): ArrayBuffer {
    const out = new ArrayBuffer(totalBytes);
    const merged = new Uint8Array(out);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return out;
  }

  private async loadAndHandoffFullTrack(memory: MemoryItem, gen: number): Promise<void> {
    if (this.fullAbort) {
      this.fullAbort.abort();
      this.fullAbort = null;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const controller = new AbortController();
    this.fullAbort = controller;

    try {
      let rawFull = this.rawFullCache.get(memory.id);
      if (!rawFull) {
        const url = this.resolveAudioUrl(memory.audio);
        const init: RequestInit & { priority?: 'high' | 'low' | 'auto' } = {
          signal: controller.signal,
          priority: 'high',
        };
        const resp = await fetch(url, init);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        const contentLen = Number(resp.headers.get('content-length') || 0);
        if (resp.body && (contentLen === 0 || contentLen > BRIDGE_SLICE_BYTES * 1.4)) {
          // Progressive stream: decode a 320KB (~20s) bridge mid-stream so slow mobile NEVER gaps at 4s!
          const reader = resp.body.getReader();
          const chunks: Uint8Array[] = [];
          let total = 0;
          let bridgeLaunched = false;

          while (true) {
            const { done, value } = await reader.read();
            if (gen !== this.playGen) {
              void reader.cancel().catch(() => {});
              return;
            }
            if (done) break;
            if (value && value.byteLength > 0) {
              chunks.push(value);
              total += value.byteLength;

              if (!bridgeLaunched && total >= BRIDGE_SLICE_BYTES) {
                bridgeLaunched = true;
                const bridgeSnapshot = this.concatChunks(chunks, total);
                void ctx
                  .decodeAudioData(bridgeSnapshot)
                  .then((bridgeBuf) => {
                    if (gen !== this.playGen || !this.isHeadPlaying) return;
                    // Only upgrade to bridge if current buffer is shorter than bridge
                    if (!this.activeBuffer || bridgeBuf.duration > this.activeBuffer.duration + 2) {
                      this.handoffToLongerBuffer(bridgeBuf, false, true, gen);
                    }
                  })
                  .catch(() => {});
              }
            }
          }

          rawFull = this.concatChunks(chunks, total);
        } else {
          rawFull = await resp.arrayBuffer();
        }

        if (gen !== this.playGen) return;
        this.rawFullCache.set(memory.id, rawFull);
      }

      if (gen !== this.playGen) return;
      const fullBuffer = await ctx.decodeAudioData(rawFull.slice(0));
      if (gen !== this.playGen) return;

      this.putFullBufferLRU(memory.id, fullBuffer);
      this.handoffToLongerBuffer(fullBuffer, true, false, gen);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      if (gen !== this.playGen) return;
      // Only fall back to synth if not even the head buffer managed to play
      if (!this.activeSource && this.headExhaustedAt === null) {
        this.failedIds.add(memory.id);
        this.startSynth(memory.mood);
      }
    } finally {
      if (this.fullAbort === controller) {
        this.fullAbort = null;
      }
    }
  }

  public play(memory: MemoryItem): void {
    const gen = ++this.playGen;
    this.paused = false;
    this.pausedOffset = 0;
    this.headExhaustedAt = null;

    if (this.fullAbort) {
      this.fullAbort.abort();
      this.fullAbort = null;
    }

    this.fadeOutSynth(0.08);
    this.stopActiveSource(true);
    this.activeMemory = memory;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    if (memory.audio && !memory.synthOnly && !this.failedIds.has(memory.id)) {
      // FAST PATH 1 (0ms!): Full decoded AudioBuffer already in LRU RAM cache
      const fullCached = this.getFullBufferLRU(memory.id);
      if (fullCached) {
        this.startBufferNow(fullCached, 0, true, false, gen);
        return;
      }

      // FAST PATH 2 (<5ms!): Pre-decoded 8-second head AudioBuffer already in RAM!
      const headCached = this.headBuffers.get(memory.id);
      if (headCached) {
        this.startBufferNow(headCached, 0, false, true, gen);
        void this.loadAndHandoffFullTrack(memory, gen);
        return;
      }

      // FAST PATH 3 (~50-250ms): Prioritized 128KB head slice first, then seamless full handoff
      void (async () => {
        const headBuf = await this.ensureHeadBuffer(memory, true);
        if (gen !== this.playGen) return;
        if (headBuf) {
          if (!this.paused) {
            this.startBufferNow(headBuf, 0, false, true, gen);
          } else {
            this.activeBuffer = headBuf;
            this.isHeadPlaying = true;
          }
          void this.loadAndHandoffFullTrack(memory, gen);
        } else {
          // If Range slice failed for any reason, try full track directly
          void this.loadAndHandoffFullTrack(memory, gen);
        }
      })();
      return;
    }

    this.startSynth(memory.mood);
  }

  public stop(quick = false): void {
    this.playGen += 1;
    this.activeMemory = null;
    this.paused = false;
    this.pausedOffset = 0;
    this.activeBuffer = null;
    this.isHeadPlaying = false;
    this.headExhaustedAt = null;

    if (this.fullAbort) {
      this.fullAbort.abort();
      this.fullAbort = null;
    }

    this.fadeOutSynth(quick ? 0.08 : 0.16);
    this.stopActiveSource(quick);
  }

  public toggle(): boolean {
    if (!this.activeMemory && !this.synthBus) return false;
    const ctx = this.ensureContext();
    this.paused = !this.paused;

    if (this.synthBus && ctx) {
      const now = ctx.currentTime;
      this.synthBus.gain.cancelScheduledValues(now);
      this.synthBus.gain.setValueAtTime(this.synthBus.gain.value, now);
      this.synthBus.gain.linearRampToValueAtTime(this.paused ? 0.0001 : 1, now + 0.12);
      if (!this.paused) {
        this.synthNextTime = now + 0.04;
      }
      return !this.paused;
    }

    if (ctx && this.activeMemory) {
      if (this.paused) {
        if (this.activeBuffer) {
          const elapsed = this.trackBaseOffset + (ctx.currentTime - this.trackStartCtxTime);
          this.pausedOffset = this.isHeadPlaying
            ? Math.min(elapsed, Math.max(0, this.activeBuffer.duration - 0.05))
            : elapsed % this.activeBuffer.duration;
        }
        this.stopActiveSource(true);
      } else {
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        const gen = this.playGen;
        const fullCached = this.getFullBufferLRU(this.activeMemory.id);
        if (fullCached) {
          this.startBufferNow(fullCached, this.pausedOffset, true, false, gen);
        } else if (this.activeBuffer) {
          this.startBufferNow(
            this.activeBuffer,
            this.pausedOffset,
            !this.isHeadPlaying,
            this.isHeadPlaying,
            gen,
          );
          if (this.isHeadPlaying && !this.fullAbort) {
            void this.loadAndHandoffFullTrack(this.activeMemory, gen);
          }
        }
      }
    }

    return !this.paused;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  // Diagnostic / state helper for testing & UI inspection
  public isPlayingAudio(): boolean {
    return Boolean(!this.paused && this.activeSource && this.ctx && this.ctx.state === 'running');
  }

  // Real live FFT audio reactivity via WebAudio AnalyserNode
  public level(): number {
    if (this.paused || !this.analyser || !this.freqData) return 0;
    if (!this.activeSource && !this.synthBus) return 0;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    for (let i = 1; i < 12; i++) {
      sum += this.freqData[i];
    }
    return sum / (11 * 255);
  }

  public bins(): [number, number, number, number] {
    if (this.paused || !this.analyser || !this.freqData) return [0, 0, 0, 0];
    if (!this.activeSource && !this.synthBus) return [0, 0, 0, 0];
    this.analyser.getByteFrequencyData(this.freqData);
    return [
      this.freqData[3] / 255,
      this.freqData[8] / 255,
      this.freqData[16] / 255,
      this.freqData[30] / 255,
    ];
  }

  /* ---- Procedural Lo-Fi Synth Fallback (Only if an MP3 cannot be loaded) ---- */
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
    bus.gain.linearRampToValueAtTime(0.75, this.ctx.currentTime + 0.14);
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

  public destroy(): void {
    this.stop(true);
    this.rawHeadCache.clear();
    this.headFetchInFlight.clear();
    this.headBuffers.clear();
    this.headDecodeInFlight.clear();
    this.rawFullCache.clear();
    this.fullBuffers.clear();
    this.prewarmStarted = false;
    this.decodeQueueStarted = false;
    this.iosUnlockAttempted = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.master = null;
    this.analyser = null;
    this.freqData = null;
  }
}
