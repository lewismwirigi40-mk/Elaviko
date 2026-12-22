let audioCtx: AudioContext | null = null;
let cachedAudio: HTMLAudioElement | null = null;

export function primeNotificationSound(): void {
  if (typeof window === "undefined") return;
  if (!cachedAudio) {
    cachedAudio = new Audio("/sounds/notification.mp3");
    cachedAudio.preload = "auto";
  }
}

export function playNotificationSound(): void {
  if (typeof window === "undefined") return;

  try {
    if (!cachedAudio) {
      cachedAudio = new Audio("/sounds/notification.mp3");
    }
    cachedAudio.currentTime = 0;
    const p = cachedAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        // Browser autoplay blocked; fall back to WebAudio beep
        playFallbackBeep();
      });
    }
  } catch {
    playFallbackBeep();
  }
}

function playFallbackBeep(): void {
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.16);
  } catch {
    // ignore
  }
}