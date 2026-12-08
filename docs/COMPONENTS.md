# Component Reference

All components are function components using hooks, written in `.tsx`, and exported as **named exports** (`export const X: React.FC<...>`), except `App.tsx` which uses a `default export function App()`. Follow whichever pattern matches the file you're editing.

None of these components have unit/integration tests. None have Storybook stories. This doc is the closest thing to a spec for each one — keep it in sync when behavior changes.

---

## `App.tsx` (default export)

The root shell. Renders `Navbar` + a conditionally-mounted page section + `Footer`, always visible.

- **State:** `currentPage: string` (one of `'hero' | 'about' | 'case-comp' | 'events' | 'resources' | 'get-involved'`, default `'hero'`).
- **`handleNavigate(pageId)`:** sets `currentPage`, writes `window.location.hash`, and does an instant scroll-to-top (`App.tsx:16-20`).
- **Hash sync effect:** listens for `hashchange` and mirrors the URL hash back into `currentPage`, gated to the fixed page-id allow-list (`App.tsx:23-34`). Unknown hashes are silently ignored (state doesn't change, page doesn't 404 — it just stays on whatever was last valid).
- **Hero page is special:** it's the only "page" that's actually a composite — `HeroSection` plus an inline "Explore Society Portals" bento grid of five nav buttons (`App.tsx:49-160`), not a separate component. If you need to change those cards, edit them directly in `App.tsx`.
- Every non-hero page renders its section component directly from the `PAGES` map in `App.tsx` — there is no breadcrumb bar; the navbar's active tab shows where you are.

---

## `Navbar.tsx`

Fixed-position header, always mounted regardless of page.

- **Props:** `activeSection: string`, `onNavigate: (id: string) => void`.
- **State:** `isScrolled` (toggles a blurred/shadowed style past `scrollY > 20`), `mobileMenuOpen`, `mobileGroup` (which dropdown group is expanded in the drawer; opening the drawer expands the group holding the current page).
- Reads nav link labels/hrefs/ids from `siteConfig.json`'s `navigation.centerLinks` and `navigation.specialLink` — **do not hardcode new links here**; add them to the JSON instead (see [DATA_AND_CONTENT.md](./DATA_AND_CONTENT.md)).
- Mobile drawer duplicates the same link list plus a full-width CTA button.
- **Dropdown tabs:** a `centerLinks` entry with `children` renders through the local `NavDropdown` component (desktop) — click toggles, mouse hover opens with a 150 ms close delay, Escape / outside click / tabbing out closes. The menu hangs below the pill with a `pt-3` invisible bridge so the cursor can cross the gap. The tab never navigates; it's highlighted when any child is the current page (`isLinkActive`). In the drawer the same entry is an expander with the children indented beneath it.
- Uses `UESLogo` for the brand mark, clicking it navigates home.

---

## `UESLogo.tsx`

Presentational-only, no state, no data fetching.

- **Props:** `className?`, `showText?` (default `true`), `size?: 'sm' | 'md' | 'lg' | 'xl'` (default `'md'`), `textColor?` (default `text-[#2D0A0C]`).
- Renders the logo image from `LOGO.jpeg` (`src/assets/images.ts`) plus an optional wordmark. At `size="sm"` the wordmark is suppressed even if `showText` is true (`UESLogo.tsx:36`).
- Used by both `Navbar` and `Footer` (Footer passes `textColor="text-white"` for its dark background).

---

## `HeroSection.tsx`

Landing page hero.

- **Props:** `onNavigate: (id: string) => void`.
- Composition of `siteConfig.json` copy + `EarthModel` + three "bento" info cards (mission/membership stats, a "Weekly Meeting" card read from `general.json`'s `generalMeeting`, and a resources teaser).
- **Layout:** two columns from `lg` (`6/6`, then `7/5` from `xl`), stacked below `lg` with the photo first. From `lg` the row is **one screen tall** (`HERO_ROW_CLASS`: `100svh` minus the navbar and padding, clamped 620–780px), so the title, subtitle and buttons always sit above the fold.
  - **Left:** the `PanelRealTalk` club photo (`<Photo priority>` from `HOME_PHOTOS` in `src/assets/images.ts`; `aspect-[4/3]` while stacked, and from `lg` it takes whatever height the text leaves — a short screen gets a wider crop, not a clipped button row), the two-line H1 (`hero.headline_lines`), then the subheading beside the two CTA buttons from `xl` (stacked under it below that).
  - **Right — the globe stage:** a box holding `EarthModel` (`STAGE_CLASS` in `src/lib/heroStage.ts`: fixed while stacked, the full row height from `lg`). It never changes size while a region is open; the region card opens *inside* it and the camera dollies out to make room, so the page around it never reflows.
  - The H1's size is a clamp on the **column**, not the page (`7vw` while stacked, `3.5vw` from `lg`), so the longer line — "Fostering Tomorrow's" — never wraps. If the copy is lengthened, those vw terms are what to lower.
- **Launch sequence — the one piece of real state here.** The splash is an overlay, not a gate, so this section is fully painted (model loaded, globe spinning) before the curtain lifts. The top block therefore holds itself hidden until the `RevealGate` context opens (`splashDone && pageEntered` in `App.tsx`), then plays once: the photo wipes up out of its bottom edge (a `clip-path` on the outer wrapper) while easing back from a slight push-in (a `scale` on the inner one) → each title line rises out of its own `overflow-hidden` mask a beat apart → the globe grows about its centre → subheading and buttons. Timings live in `src/lib/motion.ts` (`heroIntro`, `heroPhotoFrame`, `heroPhotoZoom`, `heroHeadlineLine`, `heroGlobe`, `heroTail`); the globe's beat deliberately overruns all the others.
  - A **module-level** `introPlayed` flag, not state, suppresses a replay — picking another tab unmounts this component (`<AnimatePresence mode="wait">`), so without it the globe would re-grow on every return to Home.
  - The globe wrapper reuses `useSettleTransform` from `Reveal.tsx` to strip the settled inline `scale(1)`. See [KNOWN_ISSUES_AND_TECH_DEBT.md](./KNOWN_ISSUES_AND_TECH_DEBT.md) on transforms and containing blocks — that wrapper is the ancestor of `RegionCard`.
  - `HERO_INTRO_MAX_MS` is a failsafe timer, mirroring `App.tsx`'s `pageEntered` timeout: if `onAnimationComplete` never fires the hero must not be stranded invisible.
- The "Weekly Meeting" card reads `generalMeeting` from `general.json` — the same record the Events page shows — so the two can't drift. Its date tile derives "WED" / "7PM" from the `date` and `time` strings (`MEETING_DAY`, `MEETING_HOUR`). "View Full Calendar" navigates to `events`.
- CTA buttons navigate to `case-comp` and `events`.

---

## `EarthModel.tsx`

Self-contained Three.js scene — no props; it fills whatever box its parent gives it (HeroSection's globe stage). **State:** `selectedId: string | null` (the open region). Fully documented in [3D_MODEL_VIEWER.md](./3D_MODEL_VIEWER.md); summary:

- **Loads** `public/assets/earth-cartoon/earth-cartoon.glb` (4.27 MiB, self-contained) via `GLTFLoader` and plays its two baked ~30 s clips — orbiting aircraft, spinning propellers, drifting clouds, rigged whale tails — through an `AnimationMixer`.
- Supports auto-rotation about a 16°-tilted axis and **drag-to-rotate in any direction** via **Pointer Events** (so touch works; `touchAction: 'pan-y'` keeps a vertical *swipe* scrolling the page, though a drag that begins horizontally can then move any way).
- **Seven map pins**, one per World Bank region. Hovering pulls a pin out of the globe; clicking it **dollies the camera out** — the globe shrinks and rises to the top of the stage — and opens `RegionCard` in the space freed below. Clicking anywhere else on the canvas dismisses, and the camera dollies back in once the card has collapsed. The land itself is not a target.
- ⚠️ `spinGroup` holds a **quaternion, not Euler angles**, and auto-spin is post-multiplied about the globe's own pole while drag is pre-multiplied about the screen's axes. Reintroducing `rotation.y`/`rotation.x` brings back the pole clamp that was explicitly removed.
- ⚠️ **The axis is sprung, the yaw is not.** A drag tips the pole up to 28° off the tilt axis and it eases back on release; yaw is unbounded and never rewound. The spring runs in the frame loop, never in `pointermove` (pointer events are not frame-paced), and is suspended while focusing or while a card is open — so **closing a card moves the globe**, carrying the centred region up to 35° away.
- Honours `prefers-reduced-motion: reduce` by holding **both** the yaw and the baked animations still. With no pause button this is the only way out of a permanently spinning globe — don't drop it.
- ⚠️ **Click-vs-drag threshold is load-bearing.** A press selects only if the pointer moved under 6 px in under 400 ms. Remove it and every drag ending over a pin opens a card.
- ⚠️ **Hit testing is screen-space, not a raycast** — each pin head is projected to the canvas and the nearest within 30 px wins (`src/lib/regionPins.ts`). Three things matter: far-side pins must be rejected by a camera-facing test or you can hover one through the planet, overlapping pins tie-break by depth, and the target is the pin's **seated** head (`hitWorld`) — aim at the lifted one and hovering moves the thing you are hovering, which flickers at the limb.
- ⚠️ **Pins are added after `Box3.setFromObject(model)`.** Earlier and they inflate the fit radius, silently shrinking the globe.
- ⚠️ `HOVER_SCALE` (1.3) is not decoration. A pin facing the camera lifts almost along the view axis, where the movement is invisible; the growth is what makes hover read at every orientation.
- ⚠️ `selectedId` must **never** enter the mount effect's dependency array — re-running it re-downloads and rebuilds the whole scene. Two mirror refs (`selectedRef`, `pendingFocusRef`) exist precisely so it doesn't have to.
- ⚠️ **Vendor branding is stripped at load and must stay stripped.** The asset carries the model author's logo on 4 pin-like sign nodes *and* on 2 banners towed behind the aircraft; the banners are identifiable only by their `ox-logo` material, not their names. Removing the nodes also requires filtering the matching animation tracks. See [3D_MODEL_VIEWER.md](./3D_MODEL_VIEWER.md).
- ⚠️ **The dolly is a camera move plus a projection view offset, not a CSS scale.** The zoomed framing is derived each leg from the stage size and the measured height of an invisible, always-mounted card slot (`CARD_SLOT_CLASS`), so the card's height is stated once. Because every screen-space query goes through `camera.project`/`unproject`, the pin hit test and the dev seams stay correct while zoomed. See [3D_MODEL_VIEWER.md](./3D_MODEL_VIEWER.md#camera-dolly-for-the-region-card).
- ⚠️ Camera distance is computed per aspect ratio by `fitDistance` and **must be recomputed on resize** — which view half-angle binds flips between desktop and mobile. Don't replace it with a fixed `camera.position.set`.
- ⚠️ Fit radius is half the largest `Box3` dimension, **not** `Box3.getBoundingSphere()` — the latter returns the half-diagonal and frames the planet about a third of the size it should be.

---

## `RegionCard.tsx`

The region details that open under the hero Earth when a pin is clicked. **Props:** `region: EconomicRegion | null`, `meta`, `onClose`.

- **One card, one fixed size, at every breakpoint.** It fills the bottom of the globe stage (`CARD_SLOT_CLASS` in `src/lib/heroStage.ts`: 380 / 420 / 470 px tall), full stage width. Sized so the longest region fits without scrolling from `sm` up; on a phone it is shorter and scrolls internally (`data-lenis-prevent`, `overscroll-contain`).
- **Shell vs content.** The shell is keyed only on "is a region open": it scales open from its **top-centre point** (`transform-origin: 50% 0%`), out of the globe above it, and collapses back into that point on close. The content inside is keyed on `region.id`, so picking another pin while the card is open crossfades the text inside a shell that stays put — a fixed-size card has nothing to resize to, so replaying the open would be pure noise.
- **Choreography** with EarthModel's dolly, timed against each other rather than chained (`regionCardShell` / `regionCardContent` in `src/lib/motion.ts`, `ZOOM_*` in `heroStage.ts`): on open the dolly starts at 0 ms, the shell opens at 300 ms into the space the globe is vacating, and the content fades up at 420 ms once the shell is nearly full size. On close the shell collapses first and the dolly-in waits 140 ms for it.
- Indicators are a two-column **label/value spec sheet**, not tiles — seven tiles need three ~66 px rows, seven rows need four ~28 px ones, and that difference is what lets a whole region fit in one fixed card.
- ⚠️ **Positioned `absolute` inside EarthModel's wrapper, never `fixed`.** Framer leaves `transform: translate(0px)` on settled elements, and any non-`none` transform makes that element the containing block for `position: fixed` descendants. Staying absolute avoids meeting the problem.
- ⚠️ **If you change the card's height, change `CARD_SLOT_CLASS`, nowhere else.** EarthModel measures the invisible slot carrying that class to frame the dollied-out globe above it.
- **Deliberately not a modal:** no scroll lock, no backdrop, no focus trap. The page behind stays live. It does have `Escape`-to-close and `aria-label`s.
- ⚠️ **The source footer is not decoration.** It renders `meta.source`, `vintage` and a link to `sourceUrl`. This hero previously showed invented economic figures; provenance is the whole difference. Don't drop it for layout reasons.

---

## `Photo.tsx`

One of the club's photos, cropped to whatever box the caller gives it. **Props:** `photo: SitePhoto` (from `src/assets/images.ts`), `className` (the box — e.g. `aspect-[4/3] w-full`), `priority`.

- The caller owns the box; the photo owns the crop. `object-cover` plus the registry entry's `focal` (`object-position`) decide what survives a tight crop, so a call site never needs to know where the people are in the frame.
- `width`/`height` come from the registry, so the slot reserves its space before the bytes land. `priority` switches lazy loading to eager + `fetchpriority="high"` — use it only above the fold.
- Flat, like every surface: the card radius, a sand placeholder fill, no stroke or shadow.

---

## `PhotoCarousel.tsx`

Auto-playing carousel of club photos. **Props:** `photos: readonly SitePhoto[]`, `className` (the frame's box, default `aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] max-h-[calc(100svh-12rem)]`, so it fits under the navbar on a short laptop), `intervalMs` (default 5000). Used on the About page with `ABOUT_PHOTOS`.

- Each slide is a `<Photo>`, so crops follow the photo's `focal`. Only the current slide is mounted and the next one is preloaded, so a visitor downloads the photos one at a time.
- Arrows, dots (`aria-current` on the active one), swipe (`drag="x"`, 80 px or 400 px/s threshold) and left/right arrow keys while focus is inside.
- Auto-play restarts its clock on every move and pauses on hover, on focus inside, while the tab is hidden, and always under reduced motion (which also swaps slides instantly). The slide region is `aria-live="polite"` only while paused.

---

## `AboutSection.tsx` (About UES page, `#about`)

- **Props:** `onNavigate: (id: string) => void` — passed to every page by `App.tsx`.
- Renders mission/vision copy from `general.json`, a `PhotoCarousel` of `ABOUT_PHOTOS` between the mission header and the vision banner, the 4 "pillars" (icon keyed against a local `pillarIcons` lookup map — see gotcha below), and a 4-item history timeline.
- Ends with two navigator tiles (`ABOUT_LINKS`) to the Leadership and Alumni pages.
- **Icon lookup gotcha:** `pillar.icon` in `general.json` is a string (`"BookOpen"`, `"Trophy"`, etc.) resolved against the `pillarIcons` record. Adding a pillar with a new icon name in JSON requires adding a matching entry to this map, or nothing renders for that icon (no fallback/placeholder).

---

## `LeadershipSection.tsx` (`#leadership`)

- **State:** `activeOfficer: Officer | null` (bio dialog), plus refs for returning focus to the card that opened it.
- Renders the current officer grid from `officers.json`'s `members`. There is no committee filter; every officer is always shown. A button at the foot links to the Alumni page.
- **Officer grid is flex-wrap, not CSS grid**, so a short last row centres itself (2 per row on phones and from `sm`, 4 from `lg`, 5 from `2xl`). Card widths are `calc()`'d against the gutter (`gap-4` on phones, `gap-6` from `sm`); change the gap and the widths together.
- **Officer cards are photo-first**: name centred above a `aspect-[4/5]` portrait, title right-aligned below it in an accent colour cycled by index (`ROLE_COLORS`). Everything else about an officer — year, majors, minors, committee, bio, contact links — lives only in the dialog, so a field that stops rendering there becomes unreachable. Photos resolve from the officer's `id` via `lib/profilePhotos.ts`; a missing file falls back to initials in the same box.
- **The card carries `layoutId`, so it must not be wrapped in anything that animates a transform** (hence the plain `<Reveal>` around the grid, not `<Reveal stagger>`). Framer owns the hover lift; the card's class is the plain flat card (`CARD_MOTION`) with no CSS movement, because a CSS translate on top of a Framer `y` would double the movement.
- Officer modal shows full bio + mailto link + LinkedIn link, driven by clicking any officer card.

---

## `AlumniSection.tsx` (`#alumni`)

- **State:** `term: string | null` and `title: string | null` — the Semester and Position filter chips (`null` = All). They combine with AND.
- One card per person from `officers.json`'s `alumni`, so nobody is listed twice: name, LinkedIn icon link, titles joined with `·` (ranked by `POSITION_RANK`), and a chip per semester (oldest → newest). The selected semester chip and the selected title are highlighted on each matching card.
- Cards sort by most recent semester (`termKey`: `AU25` → 20253, SP < SU < AU), then highest position, then name. Filter options are derived at module load from the data.
- No matches shows a "Clear filters" button. Cards enter/exit with a `popLayout` fade (instant under reduced motion).
- A button at the foot links back to the Leadership page.

---

## `CaseCompSection.tsx`

- **State:** `isRegModalOpen`, `timeLeft: {days, hours, minutes, seconds}`.
- Live countdown to `caseCompData.registrationDeadline`, recalculated via `setInterval(updateTimer, 1000)`, cleared on unmount (`CaseCompSection.tsx:17-37`). ⚠️ Does not guard against the deadline already having passed — `difference > 0` check means the timer simply freezes at zero rather than showing "Registration Closed" messaging.
- Renders prize tiers, competition tracks, a 5-step timeline, and sponsor logos (icon keyed via local `sponsorIcons` map, same pattern/gotcha as `AboutSection`'s `pillarIcons` — note `caseComp.json` sponsor logo value `"BarChart3"` is actually mapped to a `Trophy` icon, `CaseCompSection.tsx:41`, likely a copy-paste artifact worth a look).
- Renders `RegistrationModal`, controlling its `isOpen`/`onClose`.

---

## `RegistrationModal.tsx`

Case competition team registration form.

- **Props:** `isOpen: boolean`, `onClose: () => void`.
- **State:** full form object (`teamName`, `university`, `track`, `leadName`, `leadEmail`, `leadPhone`, `member2-4`, `agreedToRules`), `submitted`, `refId`.
- On submit: fires `canvas-confetti`, generates a fake reference ID client-side (`'UES-2026-' + random 6-digit number`, `RegistrationModal.tsx:42`), and shows a static "confirmed" screen. **Nothing is sent anywhere** — closing the modal or reopening it resets all state (component fully unmounts via the `if (!isOpen) return null;` early return, `RegistrationModal.tsx:28`).
- Track options are pulled from `caseCompData.tracks`.

---

## `EventsSection.tsx`

Stateless. Three blocks:

- Header ("Society Calendar" pill, title, subtitle).
- A general meeting strip from `general.json`'s `generalMeeting` (date, time, location).
- The public Google Calendar, embedded as an `<iframe>` whose URL comes from `src/data/calendar.json` via `src/lib/calendar.ts`. It sits in a white frame on purpose: Google's embed is light-only and has no theming parameter. When `hasCalendar` is false (blank URL) a placeholder of the same height (`560px`, `700px` from `md`) renders instead, because an `<iframe src="">` would load the page inside itself.

Events are managed in Google Calendar, so there's no event data, filtering, or RSVP flow in the app.

---

## `EconomicReviewSection.tsx` (`#economic-review`)

The student journal. See [ECONOMIC_REVIEW.md](./ECONOMIC_REVIEW.md) for the data seam and Supabase plan.

- **Props:** `onNavigate` (unused; kept for the `PAGES` signature).
- **State:** `articles` (null while loading), `openId` (the article in the reader; `null` shows the index). Opening/closing an article scrolls to top. The reader is not URL-addressable.
- **Index:** featured article (hidden while a filter or search is active), category chips + search, card grid, "Write for the Review" mailto call-out to the org inbox.
- **Reader:** header, abstract, `parseBody` blocks rendered as text (no HTML), optional PDF link, `CommentThread`, and up to three other articles.
- **`CommentThread`:** loads via `fetchComments`, posts via `postComment`. While `COMMENTS_ENABLED` is false the form is a disabled preview with a notice.

---

## `ResourcesSection.tsx`

Two independent halves:

1. **Static download cards** from `resources.json`'s `academicGuides`. Clicking "Download" is intercepted (`e.preventDefault()`) and replaced with a browser `alert()` (`ResourcesSection.tsx:90`) — there are no real files behind these (`downloadUrl` is literally `"#"` in the JSON for all four entries).
2. **A live macroeconomic policy simulator** — four sliders (interest rate, money supply, tax rate, government spending) feeding hand-written linear formulas (`ResourcesSection.tsx:14-17`) that derive GDP growth, inflation, and unemployment, plus a status badge (`Goldilocks Growth` / `Stagflation Risk` / `Economy Overheating` / `Recessionary Pressure`) and a hand-drawn inline SVG AD/AS supply-demand curve chart that shifts based on the derived values. This is entirely illustrative/pedagogical — the formulas are not sourced from any real economic model, just tuned to feel plausible for a student audience. Don't treat the outputs as economically rigorous; if asked to "fix the math," get explicit requirements on what behavior is desired rather than assuming a bug.

---

## `GetInvolvedSection.tsx`

Two independent halves:

1. **Why Join + socials panel.** A static "Why Join UES?" card beside a list of links to every entry in `contact.json`'s `socials` (via `socials`/`getSocialIcon` from `lib/contact.ts`, the same source the footer uses) plus the org email. There is no membership/committee form; adding a social to `contact.json` (with a mapped icon) adds it here automatically.
2. **Searchable/filterable FAQ accordion**, driven by `faqs.json`. `activeFaq` defaults to `'faq-1'` (i.e., the first FAQ is open on initial render). Category filter pills are hardcoded (`['All', 'Membership', 'Case Competition', 'Resources & Journal', 'Get Involved']`) and must be kept in sync with whatever `category` values appear in `faqs.json` (same pattern/risk as the committee and events-category filters elsewhere).

---

## `Footer.tsx`

- **Props:** `onNavigate: (id: string) => void`.
- **State:** `newsEmail`, `subscribed` — newsletter signup is client-only, same pattern as every other form in this app (no backend).
- Quick links are pulled from `siteConfig.json`'s `navigation.centerLinks` (kept in sync with the navbar automatically since they share the same source).
- Social icons (LinkedIn/Twitter/GitHub) link to the **bare root domains** (`https://linkedin.com`, `https://twitter.com`, `https://github.com`) — these are placeholders, not the org's actual social profiles. Replace with real URLs before this is considered launch-ready copy.
- Copyright year is computed live via `new Date().getFullYear()`.
