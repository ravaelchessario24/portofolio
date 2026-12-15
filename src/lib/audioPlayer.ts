/**
 * Shared singleton audio preview controller for VIBES Vinyl (LANY — Stuck)
 * and AppleMusicCard players so only one track plays at a time.
 */

type Listener = (state: { activeId: string | null; progress: number; loading: boolean }) => void;

let audioEl: HTMLAudioElement | null = null;
let currentId: string | null = null;
let isLoading = false;
let currentProgress = 0;
const listeners = new Set<Listener>();

function emit() {
  const snapshot = { activeId: currentId, progress: currentProgress, loading: isLoading };
  listeners.forEach((fn) => fn(snapshot));
}

function ensureAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'none';
    audioEl.volume = 0.72;
    audioEl.addEventListener('timeupdate', () => {
      if (!audioEl || !audioEl.duration || Number.isNaN(audioEl.duration)) return;
      currentProgress = Math.min(1, audioEl.currentTime / audioEl.duration);
      emit();
    });
    audioEl.addEventListener('playing', () => {
      isLoading = false;
      emit();
    });
    audioEl.addEventListener('ended', () => {
      currentId = null;
      currentProgress = 0;
      isLoading = false;
      emit();
    });
    audioEl.addEventListener('error', () => {
      currentId = null;
      currentProgress = 0;
      isLoading = false;
      emit();
    });
  }
  return audioEl;
}

export function subscribeAudio(listener: Listener): () => void {
  listeners.add(listener);
  listener({ activeId: currentId, progress: currentProgress, loading: isLoading });
  return () => {
    listeners.delete(listener);
  };
}

export function toggleTrackPreview(
  id: string,
  previewUrl: string,
  options?: { loop?: boolean },
) {
  const el = ensureAudio();
  if (!el) return;

  if (currentId === id && !el.paused) {
    el.pause();
    currentId = null;
    isLoading = false;
    emit();
    return;
  }

  try {
    const resolvedUrl =
      typeof window !== 'undefined' ? new URL(previewUrl, window.location.href).href : previewUrl;
    el.pause();
    el.loop = Boolean(options?.loop);
    if (el.src !== resolvedUrl) {
      el.src = resolvedUrl;
      currentProgress = 0;
    } else if (!options?.loop) {
      el.currentTime = 0;
      currentProgress = 0;
    }
    currentId = id;
    isLoading = true;
    emit();
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        currentId = null;
        isLoading = false;
        emit();
      });
    }
  } catch {
    currentId = null;
    isLoading = false;
    emit();
  }
}

export function stopTrackPreview() {
  if (!audioEl) return;
  audioEl.pause();
  currentId = null;
  currentProgress = 0;
  isLoading = false;
  emit();
}
