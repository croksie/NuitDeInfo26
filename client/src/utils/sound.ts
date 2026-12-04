let sharedCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

export function setSoundMuted(value: boolean): void {
  muted = value;
}

export function isSoundMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sound = {
  click(): void {
    playTone(520, 0.06, 'triangle', 0.05);
  },
  chip(): void {
    playTone(1480, 0.05, 'sine', 0.06, 0);
    playTone(2120, 0.06, 'triangle', 0.045, 0.02);
  },
  token(): void {
    playTone(880, 0.09, 'sine', 0.07, 0);
    playTone(1318.5, 0.14, 'sine', 0.07, 0.07);
  },
  spin(): void {
    [320, 410, 500, 620, 740].forEach((f, idx) => {
      playTone(f, 0.05, 'square', 0.035, idx * 0.045);
    });
  },
  rouletteTicks(durationMs = 2400): void {
    const ctx = getCtx();
    if (!ctx) return;

    const totalTicks = 16;
    const durSec = durationMs / 1000;
    for (let i = 0; i < totalTicks; i += 1) {
      // Courbe quadratique : rapide au début, décélère jusqu'au claquement final
      const progress = i / (totalTicks - 1);
      const eased = 1 - Math.pow(1 - progress, 2);
      const delay = eased * (durSec - 0.12);
      const isLast = i === totalTicks - 1;
      const freq = isLast ? 420 : 960 - progress * 340;
      playTone(freq, isLast ? 0.09 : 0.035, isLast ? 'triangle' : 'square', isLast ? 0.09 : 0.035, delay);
    }
  },
  win(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.16, 'triangle', 0.08, idx * 0.08);
    });
  },
  lose(): void {
    playTone(240, 0.18, 'sawtooth', 0.05, 0);
    playTone(170, 0.25, 'sawtooth', 0.05, 0.14);
  }
};
