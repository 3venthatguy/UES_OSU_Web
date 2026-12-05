/**
 * Officer headshot lookup.
 *
 * The headshots themselves are registered in `src/assets/images.ts`
 * (`PROFILE_PHOTOS`), alongside every other image on the site. An officer's `id`
 * in `src/data/officers.json` *is* their photo's filename: `"id": "devarth-patel"`
 * resolves to `src/assets/profiles/devarth-patel.webp`.
 *
 * The photos live under `src/` rather than `public/` so Vite fingerprints them.
 * That matters on replacement: swapping in a new headshot under the same name
 * yields a new hashed URL, where a fixed `/assets/profiles/x.webp` path would
 * keep serving whatever browsers had already cached.
 */
import { PROFILE_PHOTOS } from '../assets/images';

/**
 * Bundled URL for an officer's headshot, or `undefined` when no file matches the
 * id. Callers should fall back to `getInitials` rather than render a broken
 * image — a misnamed or missing file should degrade visibly, not silently.
 */
export function getProfilePhoto(id: string): string | undefined {
  return PROFILE_PHOTOS[id];
}

/** Every slug with a photo on disk. Useful for spotting unmatched ids. */
export const profilePhotoSlugs: string[] = Object.keys(PROFILE_PHOTOS);

/** "Devarth Patel" → "DP". Falls back to one letter for single-word names. */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';

  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}
