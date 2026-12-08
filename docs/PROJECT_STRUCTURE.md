# Project Structure

```
UES_OSU_Web/
├── .env.example              # Template for GEMINI_API_KEY / APP_URL (both currently unused by app code)
├── .gitignore
├── bun.lock                  # Bun lockfile (see tech-debt: two lockfiles committed)
├── package-lock.json         # npm lockfile
├── package.json              # scripts + dependencies (see ARCHITECTURE.md)
├── index.html                # Vite entry HTML — single <div id="root"> + <script src="/src/main.tsx">
├── metadata.json              # Google AI Studio app manifest (name, description, capabilities) — not read by app code
├── tsconfig.json              # TS compiler config, @/* path alias, noEmit (tsc used only for type-checking)
├── vite.config.ts             # Vite config: react + tailwindcss plugins, @/* alias, AI-Studio HMR toggle
│
├── assets/
│   └── .aistudio/.gitignore   # AI Studio internal scaffold folder (ignores everything inside itself)
│
├── public/                    # Static files copied as-is into the build output, served from site root
│   └── assets/
│       ├── logo/logo.jpeg              # UES logo image, referenced as /assets/logo/logo.jpeg
│       └── earth-cartoon/
│           └── earth-cartoon.glb       # 4.27 MiB hero Earth. Self-contained (all 6 textures embedded); the only 3D asset, loaded by EarthModel.tsx
│
└── src/
    ├── main.tsx               # ReactDOM root, wraps <App/> in <StrictMode>
    ├── App.tsx                # Root component: fixed Navbar + Footer shell, hand-rolled page switcher (see ARCHITECTURE.md), hash-based deep linking
    ├── index.css               # Single line: @import "tailwindcss"; (no custom global CSS)
    ├── types.ts                 # All shared TypeScript interfaces for JSON content shapes (SiteConfig, Officer, GeneralMeeting, etc.)
    │
    ├── assets/
    │   ├── images.ts            # Image hub: every image on the site (LOGO, HOME_PHOTOS, ABOUT_PHOTOS, PROFILE_PHOTOS, EVENT_PLACEHOLDERS), each with the component that renders it
    │   ├── index.ts             # `ASSETS` registry for non-image assets (the hero's 3D model)
    │   ├── profiles/            # Officer headshots, one per officer, named `<officer id>.webp` — bundled+hashed by Vite, matched by slug (globbed in images.ts)
    │   └── b-roll/              # The club's own event photos (.webp), bundled+hashed by Vite
    │       ├── home/            # PanelRealTalk.webp — the home hero photo
    │       └── about/           # The About page carousel photos
    │
    ├── lib/
    │   ├── assetLoading.ts       # Ready/progress store the splash screen subscribes to; markModelReady() is the signal it blocks on, reportModelBytes() drives its percentage
    │   ├── regionPins.ts        # Builds the seven map pins on the globe and drives their hover/select lift
    │   ├── heroStage.ts         # Hero globe-stage geometry shared by the CSS and EarthModel's camera dolly: stage/card size classes, zoom fill and timings
    │   └── profilePhotos.ts      # `getProfilePhoto(id)` over images.ts's PROFILE_PHOTOS + initials fallback
    │
    ├── components/
    │   ├── Navbar.tsx            # Fixed top nav: logo, center links, "Get Involved" CTA, mobile hamburger drawer
    │   ├── UESLogo.tsx            # Reusable logo mark (image + wordmark), used in Navbar and Footer
    │   ├── HeroSection.tsx        # Landing hero: club photo + title/CTAs on the left, globe stage on the right, stat bento cards below
    │   ├── Photo.tsx              # A club b-roll photo (SitePhoto from images.ts) cropped to the caller's box
    │   ├── PhotoCarousel.tsx      # Auto-playing photo carousel (arrows, dots, swipe); used for ABOUT_PHOTOS on the About page
    │   ├── EarthModel.tsx         # Standalone Three.js scene: loads the cartoon Earth .glb, plays its baked clips, auto-spin on a sprung tilted axis + drag-to-rotate, hover a pin to lift it and click to dolly the camera out and open RegionCard
    │   ├── RegionCard.tsx         # One region's economic data in a single fixed-size card that opens under the dollied-out globe; opened by EarthModel
    │   ├── AboutSection.tsx       # About UES: mission/vision, 4 "pillars," history timeline, links to Leadership/Alumni
    │   ├── LeadershipSection.tsx  # Current officer grid + bio modal (About → Leadership)
    │   ├── AlumniSection.tsx      # Former officers, grouped by year or by position (About → Alumni)
    │   ├── CaseCompSection.tsx    # Case competition page: live countdown timer, prize grid, tracks, timeline, sponsors; opens RegistrationModal
    │   ├── RegistrationModal.tsx  # Case comp team registration form (client-only, generates a fake confirmation ref ID)
    │   ├── EventsSection.tsx      # Events page: weekly general meeting strip + embedded public Google Calendar (URL from calendar.json)
    │   ├── ResourcesSection.tsx   # Download-guide cards + a live client-side IS-LM/AD-AS macroeconomic policy simulator (sliders → derived formulas → SVG chart)
    │   ├── GetInvolvedSection.tsx # Why-join card + links to all socials (from contact.json) + searchable FAQ accordion
    │   └── Footer.tsx             # Site footer: brand blurb, quick links, newsletter signup (client-only), social links (placeholder hrefs)
    │
    └── data/                      # All site content as static JSON, imported directly by the components that use them
        ├── siteConfig.json        # Org name/colors/typography metadata, nav link config, hero copy + stats
        ├── general.json           # Mission/vision, weekly general meeting, 4 pillars, history timeline — consumed by AboutSection, EventsSection, HeroSection
        ├── officers.json          # Current officers (`members`) and former officers (`alumni`) — consumed by LeadershipSection, AlumniSection
        ├── calendar.json          # Google Calendar embed URL (blank until set) — read through src/lib/calendar.ts
        ├── caseComp.json          # Case competition theme, tracks, prizes, timeline, sponsors — consumed by CaseCompSection + RegistrationModal
        ├── resources.json         # Downloadable guide metadata + simulator default values — consumed by ResourcesSection
        ├── faqs.json              # FAQ Q&A entries — consumed by GetInvolvedSection
        └── economicRegions.json   # The World Bank's 7 regions: display-ready WDI indicators, largest economies, and each region's `pin` vector on the globe mesh — consumed by EarthModel/RegionCard
```

## Notable structural facts

- **No `pages/` directory, no router library.** All six "pages" are conditional blocks inside `App.tsx`, and their implementation components live flat in `src/components/`.
- **No `hooks/`, `context/`, `utils/`, or `services/` directories.** Nearly all logic lives inline inside the component that needs it; `src/lib/` holds the exceptions (hero ready signal, officer photo resolution, scroll/motion helpers). If you add a shared hook, `src/hooks/` would be the natural new location.
- **`src/data/` is editorial JSON only.** Nothing about the hero Earth is configurable from there — its geometry, textures and animations are all baked into the `.glb`.
- **No test directory, no test files, no test runner configured.** See tech-debt doc.
- **`src/assets/images.ts`** is the single source of truth for images: the logo, the home and About club photos (each with alt text and a focal point), officer headshots (globbed from `profiles/` by filename slug, so adding a headshot needs no edit) and the unused Unsplash event placeholders. Its header lists every file and the component that renders it. Add new images there rather than inlining URLs or importing image files in components. `src/assets/index.ts` keeps only non-image assets (the 3D model).
- **`public/assets/` holds exactly two files, and both are loaded.** The old `model/` (a ~29.3 MiB `base_basic_shaded.glb` plus a stray PNG) and `model-obj/` (a full `.obj` + loose PBR textures) directories were dead weight and have been deleted along with the procedural globe that replaced them. Keep it that way: the `earth-cartoon.glb` is self-contained, so any sibling `textures/` folder that arrives with a re-download is redundant and should not be committed.
