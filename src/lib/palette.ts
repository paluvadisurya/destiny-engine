/**
 * A cohesive violet to magenta palette. The dope system speaks in a single
 * chromatic note, so options are differentiated by tonal steps within the
 * iris / plum / magenta band rather than a competing rainbow. Hue is keyed to
 * an option's stable index so colors never shuffle as options change.
 */
export interface Swatch {
  /** Primary solid color (hsl string). */
  solid: string;
  /** Soft translucent fill. */
  soft: string;
  /** CSS gradient for bars, glows, and pills. */
  gradient: string;
  /** Hue in degrees. */
  hue: number;
}

const HUES = [273, 312, 258, 330, 288, 248, 300, 268, 322, 280, 340, 256];

export function swatch(index: number): Swatch {
  const hue = HUES[index % HUES.length];
  return {
    hue,
    solid: `hsl(${hue} 92% 70%)`,
    soft: `hsl(${hue} 92% 70% / 0.16)`,
    gradient: `linear-gradient(135deg, hsl(${hue} 100% 74%), hsl(${(hue + 26) % 360} 88% 60%))`,
  };
}
