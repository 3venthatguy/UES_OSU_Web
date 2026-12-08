# Data & Content

All visible site copy — org info, officers, the weekly meeting, case competition details, resources, FAQs — lives in static JSON under `src/data/`. There is no CMS and no runtime data fetching. **Editing content means editing these files and shipping a new build** (see [GETTING_STARTED.md](./GETTING_STARTED.md)).

Shared TypeScript shapes for this content live in `src/types.ts`. Note: the JSON files are imported directly (`import generalData from '../data/general.json'`) and TypeScript infers their shape from the JSON itself — **the interfaces in `types.ts` are not actually wired up via `satisfies` or explicit annotation on the imports**, so editing a JSON file in a way that violates `types.ts` will not raise a compile error. `types.ts` is documentation-by-convention, not an enforced contract. Keep it updated by hand when you change a JSON shape, and treat mismatches as a signal to fix the JSON, not evidence the type is wrong.

---

## `siteConfig.json` → `SiteConfig` (types.ts:1-30)

Consumed by: `Navbar.tsx`, `HeroSection.tsx`, `Footer.tsx`.

- `projectSettings`: org display name, brand hex colors (`mainColor`, `secondaryColor`, `backgroundColor`, `textColor`), typography label, contact email, physical location string.
  - ⚠️ **These color fields are not actually consumed anywhere in the codebase.** Every component hardcodes the same hex values directly in Tailwind arbitrary-value classes (`bg-[#B03A40]`, etc.) rather than reading from this config. Treat `projectSettings`'s color fields as a **documentation reference for the palette**, not a live source of truth — changing `mainColor` here will not recolor the site. See [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).
  - `contactEmail` and `location` ARE live-consumed, by `Footer.tsx`.
- `navigation.centerLinks`: array of `{label, href, id, children?}` — drives both the desktop nav bar and the mobile drawer in `Navbar.tsx`, and the footer's "Quick Links" list. `id` must match one of the page IDs App.tsx knows about (`hero`, `about`, `leadership`, `alumni`, `case-comp`, `fed-challenge`, `events`, `events-archive`, `economic-review`, `resources`, `get-involved`) or navigation silently does nothing (no matching page block renders).
  - A link with `children: [{label, id}]` becomes a **dropdown**: on desktop the tab opens a menu (click or hover) and never navigates itself; in the mobile drawer it expands to show the sub-links. The About tab uses this for About UES (`about`), Leadership (`leadership`) and Alumni (`alumni`). The tab is highlighted while any child page is open. `App.tsx` builds the slide order with each dropdown's children in place of the parent, so the menu order is also the left-to-right slide order. Adding a child page also needs an entry in `App.tsx`'s `PAGES` map.
- `navigation.specialLink`: the "Get Involved" CTA button config (`{label, href, id, style}`). `style` field (`"contained-secondary"`) is present in data but not actually read by any component — purely descriptive/unused.
- `hero`: `headline_lines` (array — **one entry per rendered line of the H1**, each of which animates in on its own; keep each line short enough to fit the container on one line, since a wrapped line silently turns the two-line headline into three), `subheading`, `object_3d_file` (documentary only — the actual loaded model path is hardcoded in `assets/index.ts`, not read from here), `action` (documentary only, not read), `stats` (array of `{value, label}` — **also currently unused**; `HeroSection.tsx` reads its member count from `general.json`'s `activeMembers` and its prize figure from `caseComp.json`'s `prizePoolTotal` instead; edit those, not `hero.stats`).

**Practical takeaway:** when asked to "update the hero stats" or "change the brand color," check first whether the field you'd naturally edit in `siteConfig.json` is actually wired to a component (per the notes above) or whether you also need to hand-edit the hardcoded value in the relevant `.tsx` file.

---

## `general.json`

Consumed by: `AboutSection.tsx` (About UES page), `EventsSection.tsx`, `HeroSection.tsx`.

- `mission_statement`, `vision_statement`: plain strings, rendered directly.
- `activeMembers`: display string (e.g. `"50+"`), the single source for the member count shown on the home page (mission copy and the stat tile in `HeroSection.tsx`).
- `generalMeeting: GeneralMeeting` (`types.ts`): `{title, date, time, location}` for the recurring general body meeting (currently "Every Wednesday", "7:00 PM", "Gerlach 275"). All four are display strings. It appears in two places, both read from here: the meeting strip above the calendar on the Events page, and the "Weekly Meeting" bento card on the home page. The home card's date tile derives its short labels from these strings — the first weekday named in `date` ("WED") and `time` without `:00` ("7PM") — so keep a weekday name in `date`.
- `pillars: Pillar[]` (`types.ts:32-37`): `{id, title, icon, description}`. `icon` must be one of the keys in `AboutSection.tsx`'s local `pillarIcons` map (`BookOpen`, `Trophy`, `TrendingUp`, `FileText`) — adding a 5th pillar with a new icon name requires also adding it to that map in the component. The layout logic treats pillar index `0` and `3` as "wide" cards (`AboutSection.tsx:70`) — adding/removing pillars will change which cards get the wide treatment unless you also adjust that index check.
- `history: HistoryItem[]` (`types.ts:39-42`): `{year, event}`, rendered as a 4-up timeline grid — works with any array length but was visually designed for 4 items (`sm:grid-cols-2 lg:grid-cols-4`).

---

## `officers.json`

Consumed by: `LeadershipSection.tsx` (`members`) and `AlumniSection.tsx` (`alumni`).

- `members: Officer[]` (`types.ts:44-61`): `{id, name, title, year, majors, minors, bio, email, linkedin, instagram, committee}`. There is no `photo` field — see below.
- `year` is free text for the undergrad year — `"'26"`, `"Senior"`, whatever reads best. It renders in the card's top-right corner and under the title in the expanded panel.
- `majors` and `minors` are arrays, rendered in the panel as comma-joined `Majors: …` / `Minors: …` lines. The card shows the joined majors as its subtitle and omits minors.
- **`id` is the headshot slug.** Photos live in `src/assets/profiles/` and are matched by filename: `"id": "devarth-patel"` renders `src/assets/profiles/devarth-patel.webp`. To add an officer, drop `<id>.webp` (`.jpg`/`.png`/`.avif` also work) into that folder and use the filename as the id — no URL to paste and no code to edit. The `import.meta.glob` lives in `src/assets/images.ts` (`PROFILE_PHOTOS`) and `src/lib/profilePhotos.ts` looks ids up in it; an id with no matching file falls back to an initials tile rather than a broken image.
- Every optional field renders only when non-empty, so incomplete entries degrade cleanly: empty `majors`/`minors` arrays and an empty `year` drop their line entirely, and an empty `email`/`linkedin`/`instagram` hides that button.
- Several entries still carry `"TODO — …"` placeholders for `title`, `year`, `majors`, and `bio`. **Replace before this is treated as production-accurate.**
- `committee` values render as a pill in the expanded panel. There is no committee filter, so this set is free-form.
- `alumni: Alumnus[]` (`types.ts`): former executive members, shown on the Alumni page as **one card per person** (nobody is listed twice). Each entry is `{name, linkedin, titles, terms}`. `titles` lists every position the person held and `terms` every semester they were active, as two independent lists (which title went with which semester isn't recorded).
  - `terms` are semester codes: `AU` (autumn), `SP` (spring) or `SU` (summer) plus a 2-digit year — `"AU25"`, `"SP26"`. They sort chronologically (SP < SU < AU within a year). A value in any other format still displays as written but sorts last.
  - The page's **Semester** and **Position** filter chips are built from every distinct value in these lists, so spell each the same way everywhere (`"AU25"`, not sometimes `"Au 25"`), or it shows up as two chips.
  - Positions follow the `POSITION_RANK` list at the top of `AlumniSection.tsx` (President first, then the VPs); titles not in that list sort alphabetically after it, and `"Officer"` always sorts last. Add a new title to `POSITION_RANK` if it should sort higher.
  - Cards are ordered by most recent semester, then highest position, then name.
  - An empty `linkedin` hides that card's link. An empty `alumni` array shows a "coming soon" note instead of the list. Example entry:
  ```json
  {
    "name": "Jane Doe",
    "linkedin": "https://www.linkedin.com/in/janedoe/",
    "titles": ["VP of Finance", "President"],
    "terms": ["AU25", "SP26", "AU26"]
  }
  ```

---

## `calendar.json`

Consumed by: `src/lib/calendar.ts` → `EventsSection.tsx`.

- `title`: the iframe's accessible title.
- `embedUrl`: the society's public Google Calendar embed link (Google Calendar → Settings → Integrate calendar → `https://calendar.google.com/calendar/embed?src=...`). **This is the only place the calendar URL lives** — components import `GOOGLE_CALENDAR_EMBED_URL` / `hasCalendar` from `src/lib/calendar.ts` rather than inlining it.
- While `embedUrl` is an empty string, the Events page renders a same-size "Calendar coming soon" placeholder instead of the iframe.

Events themselves are no longer stored in this repo: they're managed in Google Calendar and appear on the site live, with no rebuild.

---

## `eventsArchive.json`

Consumed by: `EventsArchiveSection.tsx` (Events → Events Archive in the nav dropdown).

- `events: ArchivedEvent[]` (`types.ts`): `{id, title, date, image, bio, link}`. Rendered as cards in file order, so keep the newest first.
- `id`: unique key. Also a sensible name for the event's photo.
- `date`: free text ("Oct 2025", "AU25"). An empty string hides the date pill.
- `image`: either a filename in `src/assets/events-archive/` (`"networking-night.webp"`) or a full `https://` URL. Drop the file in that folder and reference it by name; `src/assets/images.ts` picks it up automatically (`getArchivePhoto`). An empty value, a name with no matching file, or a URL that fails to load shows a sand placeholder instead of a broken image.
- `bio`: a short paragraph describing the event.
- `link`: full URL for more information (Instagram post, recap article, slides). Opens in a new tab. An empty string hides the "Learn more" button.

An empty `events` array shows an "archive is on its way" message.

---

## `economicReview.json`

Consumed by: `EconomicReviewSection.tsx` through `src/lib/economicReview.ts` — never import the JSON directly, since it will be replaced by Supabase. See [ECONOMIC_REVIEW.md](./ECONOMIC_REVIEW.md).

- `articles: ReviewArticle[]` (`types.ts`): `{id, title, subtitle, authors, publishedAt, category, issue, abstract, body, pdfUrl, featured}`. Sorted newest first by `publishedAt` (ISO date, `"2026-11-18"`), whatever the file order.
- `authors`: `[{name, details}]` — `details` is free text ("Economics, '27"); empty hides it.
- `category`: one section per article; the filter chips are built from these.
- `body`: plain text — blank lines split paragraphs, `## ` starts a heading, `> ` a pull quote.
- `featured`: the first featured article leads the page (falls back to the newest).
- Empty `subtitle`, `issue` or `pdfUrl` hide those elements.

The three shipped entries are samples — replace them before launch.

---

## `caseComp.json`

Consumed by: `CaseCompSection.tsx`, `RegistrationModal.tsx`, `HeroSection.tsx`, `App.tsx`.

- `title`, `theme`: strings.
- `prizePoolTotal`: display string (e.g. `"$100"`), the single source for the prize amount everywhere it appears: the Case Comp prize heading, the registration modal blurb, the home hero CTA and stat tile, and the home hub card. Don't hardcode a dollar figure in a component or in other JSON copy.
- `registrationDeadline`: ISO datetime, drives the live countdown timer in `CaseCompSection.tsx`.
- `tracks: CaseTrack[]` (`types.ts:80-84`): `{id, name, focus}` — `name` is expected in a `"Track X: Subtitle"` format because `RegistrationModal.tsx:121-122` splits on `':'` to render a bolded prefix and a lighter subtitle; a track name without a colon will render its full name as the bold line and an empty subtitle.
- `prizes: PrizeItem[]` (`types.ts:86-90`): `{place, amount, perks}`. The **first array element** is always styled as the highlighted/gradient "1st place" card regardless of what `place` actually says (`CaseCompSection.tsx:120`, `idx === 0` check) — reordering this array changes which card gets the premium treatment, independent of the `place` text.
- `timeline: TimelineStep[]` (`types.ts:92-96`): `{date, title, desc}`, rendered as a 5-up grid (designed for 5 items: `lg:grid-cols-5`).
- `sponsors: Sponsor[]` (`types.ts:98-101`): `{name, logo}`. `logo` is a string key resolved against `CaseCompSection.tsx`'s local `sponsorIcons` map (`Building`, `BarChart3`, `Landmark`, `Globe`) — adding a sponsor with a new `logo` value requires adding a matching icon to that map, and note the existing `"BarChart3"` entry actually renders a `Trophy` icon (likely unintentional — see [COMPONENTS.md](./COMPONENTS.md)).

---

## `fedChallenge.json` → `FedChallengeInfo`

Consumed by: `FedChallengeSection.tsx` (Case Comp → Buckeye Fed Challenge in the nav dropdown).

- `title`, `tagline`, `about`: page heading, subtitle, and the "About the Challenge" paragraph.
- `season`: free text ("Spring 2027"). Shown as a pill and on the timeline; an empty string hides it.
- `link: {label, url}`: the button beside the About paragraph, opening in a new tab (sign-up form, info page). An empty `url` hides the button; an empty `label` falls back to "Learn more".
- `highlights: Array<{title, desc}>`: numbered cards under "What to Expect", 3-up on desktop. An empty array hides the section.
- `timeline: TimelineStep[]`: `{date, title, desc}`, 4-up on desktop (designed for 4 items). An empty array hides the section.

---

## `resources.json`

Consumed by: `ResourcesSection.tsx`.

- `academicGuides: ResourceItem[]` (`types.ts:103-112`): `{id, title, category, author, downloadUrl, format, size, description}`. All four current entries have `downloadUrl: "#"` — there are no real files backing these; clicking "Download" shows a browser `alert()` instead of downloading (see [COMPONENTS.md](./COMPONENTS.md)). If real downloadable files are added, point `downloadUrl` at real asset paths (e.g. under `public/`) and remove the `e.preventDefault()` + `alert()` interception in `ResourcesSection.tsx:90`.
- `simulatorDefaults`: `{moneySupply, interestRate, taxRate, governmentSpending}` — **documentary only, currently unused.** `ResourcesSection.tsx` hardcodes its own slider defaults (`interestRate: 4.5, moneySupply: 150, taxRate: 22, govtSpending: 180`, `ResourcesSection.tsx:7-10`) which do not match this JSON block's values. If you want the sliders to actually start from `simulatorDefaults`, that's a real (small) implementation gap to fix, not a JSON edit.

---

## `faqs.json`

Consumed by: `GetInvolvedSection.tsx`.

- `items: FAQItem[]` (`types.ts:114-119`): `{id, category, q, a}`.
- `category` values currently in use: `"Membership"`, `"Case Competition"`, `"Resources & Journal"`, `"Get Involved"`. Must stay in sync with the hardcoded filter pills in `GetInvolvedSection.tsx:25`.
- `id` values (`"faq-1"` etc.) matter beyond uniqueness: `GetInvolvedSection.tsx` initializes `activeFaq` state to the literal string `'faq-1'` (`GetInvolvedSection.tsx:21`), so the first FAQ open-by-default only works if an item with `id: "faq-1"` exists. Renaming/removing that specific ID means nothing is expanded on initial render (not a crash, just a UX regression).

---

## `economicRegions.json` → `EconomicRegionsFile`

Consumed by: `EarthModel.tsx` (pin placement) and `RegionCard.tsx` (everything else).

This file is **not editorial copy like the rest of this directory**. It has three parts with very different rules.

### The regions

The **World Bank's seven official regions**, matching how the World Bank itself publishes data: North America (`NAC`), Latin America & the Caribbean (`LCN`), Sub-Saharan Africa (`SSF`), Middle East & North Africa (`MEA`), Europe & Central Asia (`ECS`), South Asia (`SAS`), East Asia & Pacific (`EAS`). There is no `antarctica` entry: it existed only to swallow ice-sheet clicks back when the land was clickable, and with pins as the only target there is nothing to swallow.

Two membership facts that surprise people, both correct and both reflected in the data:

- **Mexico is in Latin America, not North America.** The World Bank's `NAC` is only the United States, Canada and Bermuda.
- **Afghanistan and Pakistan are in the Middle East region, not South Asia.** The World Bank redrew this around 2024–25; the region's official name is now *"Middle East, North Africa, Afghanistan & Pakistan"*, and **no aggregate for the old definition remains** — `MEA`, `MNA` and `TMN` all include them. The card keeps the short title "Middle East & North Africa" and says so in its blurb; South Asia is correspondingly down to six economies.

### The figures — sourced only, never authored

The hero previously carried an economic overlay whose numbers were invented (`"+4.2% QoQ"`, `"Yield 4.15%"`); it was deleted for that reason. Everything here traces to one release instead:

- `meta.source` / `sourceUrl` / `vintage` are rendered in the card footer as a link. **Never ship a figure that footer cannot account for.**
- Current values are **World Bank World Development Indicators**, series `NY.GDP.MKTP.CD`, `NY.GDP.PCAP.CD`, `NY.GDP.MKTP.KD.ZG`, `FP.CPI.TOTL.ZG`, `SP.POP.TOTL` and `SL.UEM.TOTL.ZS`, taken **unmodified**.
- **One value is computed and it is disclosed in `meta.note`:** share of world GDP, each region's published GDP over the published world total. This is meaningful precisely because the seven regions partition the world — they sum to 99.996 % of it, and their shares to 100.00 %.
- **Vintages can differ, so every rate label carries its own year.** Everything is 2025 except North America's inflation, whose latest WDI print is 2024. Don't quietly relabel it.
- Values are **pre-formatted strings** (`"$33.1T"`, `"2.1%"`), the same way `general.json` stores the meeting `time`. This keeps rounding and scaling out of the component, so there is no way for rendering to quietly change a published number.

**To refresh:** run `npm run refresh:data` ([scripts/refreshEconomicData.ts](../scripts/refreshEconomicData.ts)). It pulls the six series plus the world aggregate, takes the newest non-null year **per region per series** (North America's CPI lags the others by a year, which is why each rate label carries its own year), recomputes GDP share, rebuilds `economies[]` from country-level GDP, and updates `meta.vintage`. Pass `--check` to detect drift without writing.

The script rewrites **only** `indicators`, `economies` and `meta.vintage`. `id`, `name`, `blurb` and `pin` are copied through untouched, and it refuses to write if any `pin` moved. Regenerating against unchanged upstream data produces a byte-identical file, so a non-empty `git diff` always means the figures genuinely moved.

`.github/workflows/refresh-economic-data.yml` runs this weekly (Mondays 06:17 UTC) and opens a PR when the figures change — it never pushes to `main`. **Read the blurb check in the job summary before merging**: blurbs quote figures and make comparative claims ("the fastest-growing region", "the highest inflation of any region") that a refresh can silently falsify, and the script flags them but never rewrites prose.

Country display names are mapped to card-friendly forms (`DISPLAY_NAMES` in the script) — WDI publishes "Korea, Rep." and "Egypt, Arab Rep.", which read as jargon on a card. Add to that map when a newly-ranked country arrives with a formal name.

### `pin` — do not hand-edit

A unit vector in the glTF model's local frame doing three jobs at once: where the region's map pin is planted on the globe, what the screen-space hit test measures the cursor against, and where the camera turns when the region is selected.

Four are the region's **GDP-weighted centre**; three are placed at a named location instead (Latin America at the centre of South America, Middle East & North Africa on Egypt, Europe & Central Asia on Russia). All are snapped onto mesh terrain so no pin floats over water.

They are measured against **the .glb**, not derived from real coordinates — the model is a stylised Earth, rotated about 72° in longitude with local distortion up to ~10°, and it has landmasses the real Earth doesn't and gaps where the real one has land (there is no European Russia on it at all). Moving one moves a pin. If the model is re-exported or a region is added, follow the procedure in [3D_MODEL_VIEWER.md](./3D_MODEL_VIEWER.md#re-measuring-the-pin-positions) rather than nudging numbers by feel.

---

## Content-editing checklist

When adding/editing an entry in any of these files:

1. Match the existing field shape exactly (check `types.ts` for the interface) — there's no schema validation, so a typo'd field name just silently fails to render rather than erroring.
2. Check whether the component that consumes it has a **hardcoded filter/category/icon-lookup list** that also needs updating (committees, event categories, FAQ categories, icon-name maps for pillars/sponsors) — this is the single most common way new content becomes invisible or unreachable in the UI. Cross-reference [COMPONENTS.md](./COMPONENTS.md) for the specific gotcha per component.
3. Run `npm run dev` and visually verify — there is no automated test coverage that would catch a content mismatch.
4. Remember JSON edits require a rebuild to reach production; they are not live-editable post-deploy.
5. `economicRegions.json` is the exception to "just edit the copy" — see its section above before touching either the figures or the `pin` vectors. Its `indicators` and `economies` are **generated**; edit them via `npm run refresh:data`, not by hand.
