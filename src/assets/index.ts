// UES non-image asset registry.
//
// Images (logo, club photos, officer headshots, placeholders) are all registered
// in ./images.ts, the single place to look up which image is used where. This
// file keeps only the assets that are not images.
//
// Paths into `public/` are built from `import.meta.env.BASE_URL` rather than
// written root-absolute: Vite does not rewrite URLs inside string literals, and
// the site deploys under a subpath (`/UES_OSU_Web/`), so a bare `/assets/...`
// would 404 in production. BASE_URL already carries its trailing slash.
export const ASSETS = {
  models: {
    // The hero's cartoon Earth, and its only 3D asset. Self-contained glTF 2.0
    // binary: geometry and all six textures live in the .glb's binary chunk, so
    // this is the single network request the hero waits on — no sibling texture
    // folder is needed, and shipping one would be dead weight.
    //
    // Carries two ~30s animation clips (orbiting planes, drifting clouds, rigged
    // whale tails) that EarthModel plays through an AnimationMixer.
    earthCartoonGlb: `${import.meta.env.BASE_URL}assets/earth-cartoon/earth-cartoon.glb`,
  },
} as const;
