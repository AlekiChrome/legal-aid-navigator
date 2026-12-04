/**
 * Decides whether the landing-page video should load at all. The still photo
 * always shows; the video is an extra for people with data and motion to spare.
 */
export type ConnectionHints = {
  reducedMotion: boolean;
  saveData?: boolean;
  effectiveType?: string;
};

export function shouldPlayHeroVideo({ reducedMotion, saveData, effectiveType }: ConnectionHints): boolean {
  if (reducedMotion) return false; // the person asked their device for less motion
  if (saveData) return false; // Data Saver or Low Data Mode is on
  if (effectiveType && ["slow-2g", "2g", "3g"].includes(effectiveType)) return false;
  return true;
}

/** Small screens get the smaller file. */
export function heroVideoSize(viewportWidth: number): "mobile" | "desktop" {
  return viewportWidth <= 720 ? "mobile" : "desktop";
}

/**
 * false: the landing page shows the drawn Brooklyn scene.
 * true: it shows the encoded footage in public/hero/. `npm run hero:encode` sets this for you.
 */
export const HERO_FOOTAGE = false;
