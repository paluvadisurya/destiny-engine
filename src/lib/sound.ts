/**
 * sound.ts. Tiny synth built on the Web Audio API. No assets, no network.
 * All cues are generated live so the bundle stays lean. Sound is opt-in and
 * gated by a `muted` flag the UI controls.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  whenOffset = 0,
) {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + whenOffset;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export const Sound = {
  /** A short cycling tick used while the reactor spins. */
  tick(muted: boolean, intensity = 0) {
    if (muted) return;
    const freq = 320 + intensity * 520;
    blip(freq, 0.05, "triangle", 0.05);
  },

  /** A descending lock sound when the spinner settles. */
  lock(muted: boolean) {
    if (muted) return;
    blip(680, 0.12, "sine", 0.08);
    blip(440, 0.16, "sine", 0.06, 0.04);
  },

  /** Triumphant arpeggio on the winner reveal. */
  win(muted: boolean) {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C major up to high C
    notes.forEach((f, i) => blip(f, 0.5, "sine", 0.09, i * 0.07));
  },
};
