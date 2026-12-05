# Design System

There is no formal design-token file and no `tailwind.config.js` theme extension, but surfaces are no longer styled ad hoc: **every card, button, badge, input and modal composes the class-string constants in `src/lib/styles.ts`** (see [Surfaces](#surfaces-srclibstylests) below). Colours are still written as Tailwind arbitrary values rather than theme names. The palette below was reverse-engineered from consistent hex values repeated across every component, cross-checked against the (unused-by-code) reference values in `siteConfig.json`'s `projectSettings`. **Treat this document as the source of truth for "what the brand colors are" going forward** — if you introduce a new color, add it here and use the exact same hex everywhere rather than eyeballing a similar shade.

## Color palette

| Token (informal name) | Hex | Used for |
|---|---|---|
| Primary / brand red | `#B03A40` | Primary buttons, active nav state, headings accents, borders, links, icons |
| Primary hover (darker red) | `#8e202b` | Hover state for primary red buttons |
| Deep red / gradient end | `#842329` | Gradient endpoints (vision banner, prize card), some icon accents |
| Secondary / accent orange | `#F07B41` | Secondary CTA ("Get Involved" button), badges, "eyebrow" label text, icon accents |
| Orange hover | `#E06C38` | Hover state for orange buttons |
| Light accent / highlight text on dark red | `#FFD3B5` | Small labels on red/gradient backgrounds |
| Background (cream) | `#FDF8F1` | Page background, light section backgrounds |
| Card surface (near-white) | `#FFFDF9` | Modal backgrounds, floating overlay cards |
| Sand (neutral fill) | `#F3E9DC` / hover `#EADBCE` | Neutral buttons, icon buttons, progress tracks — a fill that reads on both cream and white |
| Heading text (near-black/maroon-black) | `#1C1817` / `#2D0A0C` | Body base text (`#1C1817`) vs. large headings (`#2D0A0C`) — both dark, used somewhat interchangeably per component |
| Ink (rules / focus) | `#1C1817` | Section and in-card divider rules, focus rings — the same near-black as body text |
| Body text (warm gray) | `#524B47` | Paragraph/description text |
| Muted text (lighter warm gray) | `#605753` | Secondary/meta text, timestamps, small labels |
| Footer background (near-black) | `#1C1817` | Footer section only |
| Footer card surface | `#25201E` | Footer's bento sub-cards |
| Footer border | `#3A3331` | Footer dividers |
| Footer muted text | `#A39B97` / `#C2BAB5` / `#8A817D` | Footer body/link/copyright text, in decreasing emphasis |
| Success | `#10B981` (Tailwind `emerald-500`-ish, used as raw hex) | Confirmation states, "Goldilocks Growth" simulator badge |
| Info accent (blue) | `#3B82F6` | Google-blue button in RSVP modal (`#4285F4`) |
| LinkedIn blue | `#0B66C2` | LinkedIn link button in officer bio modal |

**How to use:** every component inlines these as Tailwind arbitrary-value utilities, e.g. `text-[#B03A40]`, `bg-[#FDF8F1]/80`, `border-[#B03A40]/20` (opacity suffix via `/NN`). There's no CSS variable or Tailwind theme color name for any of these — copy the hex exactly from this table (or from a neighboring component) rather than approximating.

### Hero Earth colours

**There is no globe palette in the codebase any more.** The hero Earth is an authored `.glb` (`EarthModel.tsx`), and every colour it shows is baked into the six textures inside that binary. Nothing about its appearance is editable from TypeScript, and there is no `PALETTE` const to tune.

**Its colours are deliberately NOT the site palette.** The model is a bright cartoon illustration, so its saturated blue and green are foreign to the surrounding cream / brick / orange system. It reads as a distinct illustration placed on the page rather than as part of its colour system. Do not reuse those hues elsewhere in the UI, and do not "correct" the rest of the page toward them.

The one place the site palette touches the globe is the **region pins** (`src/lib/regionPins.ts`): `#E23C42` for the body, the card surface `#FFFDF9` for the dot on top of each head. That is a deliberate exception — the pins are UI drawn onto the model, not part of the illustration — and the red is what marks them as *ours* against the model's greens and blues.

`#E23C42` is the **one colour in the app that is not from the table above**: it is the brand red `#B03A40` at the same hue, pushed up in value and saturation. The brand red is tuned for type and borders on a cream page; at pin size, under the model's deliberately soft light rig, it goes muddy. Don't "correct" it back to `#B03A40`, and don't introduce it anywhere in the DOM.

If the Earth ever needs re-grading, the only levers are:

- **The light rig** in `EarthModel.tsx` — ambient, key, cool fill, hemisphere bounce. Keep it soft: the materials are `baseColorTexture`-driven with the shading already painted in, so a hot key light blows out the land texture rather than adding form.
- **Re-exporting the `.glb`** with different textures. That's a DCC-tool change, not a code change.

## Typography

- Font: `siteConfig.json` declares `'Inter', sans-serif` as `projectSettings.typography`, but **no font is actually loaded** — there's no `<link>` to Google Fonts in `index.html` and no `@font-face` in `index.css`. The site currently renders in each browser's default sans-serif/system font stack (via Tailwind's `font-sans` utility applied in `App.tsx:37`). If pixel-perfect Inter rendering is required, a font `<link>`/import needs to be added — this is a real gap, not just documentation drift.
- Weight scale in use: `font-medium`, `font-semibold`, `font-bold`, `font-black` — headings lean heavily on `font-black` (e.g. hero H1, section H2s).
- Size scale: mostly Tailwind defaults (`text-xs` through `text-3xl`/`text-4xl`/`text-5xl` for hero-scale type). The one exception is the hero H1, which uses a fluid `text-[clamp(1.375rem,6.5vw,6rem)]` rather than a breakpoint ladder — its lines must not wrap at *any* width, and a ladder only pins five of them. It was previously a `text-9xl` background wordmark at 10% opacity sitting behind the globe; it is now a solid `#B03A40` headline with the globe tucked beneath it.

## Layout pattern: "bento grid"

The dominant layout idiom throughout the site (explicitly named "Bento" in code comments, e.g. `HeroSection.tsx:67`, `App.tsx:49`) is a `grid grid-cols-1 md:grid-cols-12` (or similar) container of independent, rounded, padded flat cards (white fill on the cream page, no stroke or shadow), each spanning a subset of columns (`md:col-span-5`, `md:col-span-4`, etc.) to create an asymmetric magazine-style mosaic rather than a uniform grid. Where a 12-column split would squeeze a card below ~200px at tablet width (the hero bento row, the footer), use `md:grid-cols-2 lg:grid-cols-12` instead. Every section's outer wrapper is the shared `CONTAINER` constant from `src/lib/styles.ts` (1280px, widening to 1440px from `2xl`). On touch screens the shared `BTN_SM` and `BTN_ICON` grow via `pointer-coarse:`, and inputs use 16px text below `sm` so iOS doesn't zoom on focus. New sections/cards should follow this pattern for visual consistency:

- Card shell: `` className={`${CARD} p-6 sm:p-8`} `` — never a hand-written class string. Clickable cards take `CARD_INTERACTIVE`; a card that brings its own background takes `CARD_FRAME_INTERACTIVE`.
- "Solid accent" variant card (used sparingly for emphasis, e.g. hero's resources teaser, case comp's 1st place prize): `CARD_FRAME` plus `bg-[#B03A40]` and white text instead of the plain light variant.
- Section wrapper convention: `py-20`, alternating `bg-[#FDF8F1]` and `bg-white/50` between adjacent sections, `border-t-2 border-[#1C1817]` at the top of each — the black rule between sections is part of the look.
- Section header convention: a small uppercase "eyebrow" label in `#F07B41`, then a large `font-black` heading in `#2D0A0C`, then a `#524B47` descriptive paragraph — repeated verbatim across `AboutSection`, `CaseCompSection`, `EventsSection`, `ResourcesSection`, `GetInvolvedSection`.

## Surfaces (`src/lib/styles.ts`)

Surfaces are **flat**: no outline stroke and no drop shadow on any card, button, pill, input, modal or panel. Separation comes from fill alone — white cards on the cream page, cream (`#FDF8F1`) inset panels and inputs inside white cards, sand (`#F3E9DC`) neutral buttons. Modals rely on their dimmed backdrop. Do not reintroduce `border-2` outlines or `shadow-*` on surfaces; directional divider rules (`border-t-2` / `border-b-2`) between sections and inside cards are kept.

| Surface | Hover | Press |
|---|---|---|
| Card (`CARD_INTERACTIVE`) | steps up 4px | settles back |
| Button (`BTN_BASE` + variant + size) | background darkens | steps down 1px |
| Modal (`MODAL`), Pill (`PILL`) | — | — |

Three rules, all of which have already caused bugs once:

1. **Class names must be complete literal strings** in `styles.ts`. Tailwind scans the file; a name assembled at runtime generates no CSS.
2. **One owner per property.** A constant that sets `bg-*`/`text-*`/`rounded-*`/padding and a call site that also sets it resolve by *stylesheet* order, not by their order in the class attribute — the override can silently lose. That is why `PILL` carries no colour and `BTN_BASE` no size: the call site names them. A one-off size takes `BTN_BASE` plus its own padding rather than a size constant.
3. **The hover uses `translate`, not `transform`** — Framer writes inline `transform` on every motion element, so the two must not share a property. Both still make the element a containing block for `position: fixed` descendants, so the interactive variants go on leaf cards and buttons only, never on a section wrapper or anything containing a modal, the navbar, or `RegionCard`.

Cards Framer already animates (the officer grid) take `CARD_MOTION`, which is the plain card with no CSS movement.

On the dark footer, `CARD_ON_DARK` is a lifted `#25201E` fill and `BTN_ON_DARK` is shape and interaction only; the call site supplies the colour.

## Border radius scale

`rounded-xl` for buttons/inputs/inset panels, `rounded-2xl` for cards and modals, `rounded-full` for pills/badges/avatars/nav. `rounded-3xl` is not used.

## Iconography

`lucide-react` exclusively, imported per-file (no shared icon barrel/wrapper component). Icon color is set via the surrounding text color utility (`text-[#B03A40]` etc.), sized via `w-4 h-4` / `w-5 h-5` conventions matching the surrounding text scale.

## Responsive breakpoints

Standard Tailwind breakpoints (`sm`, `md`, `lg`, `xl`) used throughout, no custom breakpoints defined. Mobile-first: base classes target small screens, `sm:`/`md:`/`lg:` progressively enhance. The Navbar's desktop nav (`hidden md:flex`) and mobile hamburger drawer (`flex md:hidden`) are the clearest example of the pattern.

## Motion

Hover and press states come from the surface constants in `src/lib/styles.ts` (the hover/press table above) — not from per-site `hover:`/`active:` strings, and not from `active:scale-95`. Everything with choreography uses `motion`:

- **Scroll reveals** — `<Reveal>` / `<Reveal stagger>` + `<RevealItem>` from `src/components/Reveal.tsx`. A block fades up 28px once its top edge crosses 92% of viewport height (so everything in the first screenful reveals together on page entry); cards inside a staggered grid follow 60ms apart. Shared variants live in `src/lib/motion.ts`, the trigger in `src/lib/useReveal.ts`.
- **Page transitions** — `AnimatePresence mode="wait"` in `App.tsx`. Direction comes from `siteConfig.navigation` order: a later tab enters from the right, an earlier one from the left.
- **Modals and the mobile drawer** — each owns an internal `AnimatePresence`, so they animate both in and out.
- **The hero's region card** — `RegionCard.tsx` scales open from its top-centre point beneath the globe while `EarthModel` dollies its camera out to make room, and collapses back into that point on close; picking another pin while it is open only crossfades its content. It is *not* a modal: no backdrop, no scroll lock, and it is positioned `absolute` inside the globe stage rather than `fixed` (see [KNOWN_ISSUES_AND_TECH_DEBT.md](./KNOWN_ISSUES_AND_TECH_DEBT.md) on transforms and containing blocks).
- **Club photos** — always through `<Photo>` and the image hub (`src/assets/images.ts`: `HOME_PHOTOS`, `ABOUT_PHOTOS`), which carries each photo's alt text and focal point. Photos are flat surfaces like cards: the card radius, no stroke, no shadow.

Timings and easing belong in `src/lib/motion.ts`, not inline. Every variant collapses to zero duration and zero offset under `useReducedMotion()`.

Note: `animate-in` / `fade-in` / `slide-in-from-top` were used previously but came from `tailwindcss-animate`, which is **not installed** — they rendered as no-ops and have been removed. Do not reintroduce them.
