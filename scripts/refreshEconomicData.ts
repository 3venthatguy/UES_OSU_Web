/**
 * Regenerates the figures in `src/data/economicRegions.json` from the World Bank
 * World Development Indicators API.
 *
 * Run with `npm run refresh:data`; `--check` reports drift and exits non-zero
 * without writing, which is what CI uses to decide whether to open a PR.
 *
 * ## What this script may and may not touch
 *
 * It rewrites `indicators`, `economies` and `meta.vintage`. Everything else —
 * `id`, `name`, `blurb`, `pin`, and the rest of `meta` — is copied across from
 * the existing file untouched, and the `pin` vectors are asserted unchanged
 * before anything is written. That rail matters: the pins are unit vectors
 * measured against the stylised .glb, not real coordinates (the model is
 * rotated ~72° in longitude and has no European Russia at all), so a pin
 * "corrected" toward real geography would plant a marker in the ocean.
 *
 * Blurbs are prose making comparative claims a refresh can silently falsify, so
 * they are *checked and reported on* but never rewritten — see `reportBlurbs`.
 *
 * ## Why values are stored pre-formatted
 *
 * Every figure lands as a display string ("$33.1T", "2.1%"), the same way
 * general.json stores the meeting `time`. Rounding and scaling happen here, once, so
 * the render path has nothing left to decide and cannot quietly change a
 * published number.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { EconomicRegionsFile, RegionEconomy, RegionIndicator } from '../src/types.ts';

const DATA_PATH = fileURLToPath(new URL('../src/data/economicRegions.json', import.meta.url));

const API = 'https://api.worldbank.org/v2';

/** Site region id → World Bank aggregate code, in the file's display order. */
const REGION_CODES: Record<string, string> = {
  'north-america': 'NAC',
  'latin-america': 'LCN',
  'sub-saharan-africa': 'SSF',
  'middle-east-north-africa': 'MEA',
  'europe-central-asia': 'ECS',
  'south-asia': 'SAS',
  'east-asia-pacific': 'EAS',
};

/** The world aggregate, fetched alongside the regions to compute GDP share. */
const WORLD = 'WLD';

const SERIES = {
  gdp: 'NY.GDP.MKTP.CD',
  perCapita: 'NY.GDP.PCAP.CD',
  growth: 'NY.GDP.MKTP.KD.ZG',
  inflation: 'FP.CPI.TOTL.ZG',
  population: 'SP.POP.TOTL',
  unemployment: 'SL.UEM.TOTL.ZS',
} as const;

type SeriesKey = keyof typeof SERIES;

/**
 * Window of years to ask for. Wide enough that a lagging series still has a
 * print inside it, and the newest non-null is picked per region regardless.
 */
const DATE_RANGE = '2020:2026';

/** How many named economies each region card lists. */
const ECONOMY_COUNT = 4;

/**
 * Card-friendly names for countries WDI publishes under a formal or
 * disambiguated title. Keyed by ISO-3 because the codes are stable while the
 * upstream display names are not.
 *
 * This exists because the card is UI, not a statistical annex: "Korea, Rep."
 * and "Egypt, Arab Rep." are WDI house style and read as jargon next to
 * "Japan". The map deliberately covers countries that are merely *near* a
 * region's top four as well as those currently in it — Iran trails Egypt by
 * under $2B in MENA, so the two can swap on any release, and a name should not
 * start rendering as jargon the week that happens.
 */
const DISPLAY_NAMES: Record<string, string> = {
  EGY: 'Egypt',
  RUS: 'Russia',
  KOR: 'South Korea',
  IRN: 'Iran',
  VNM: 'Vietnam',
  TUR: 'Türkiye',
  VEN: 'Venezuela',
  COD: 'DR Congo',
  COG: 'Republic of the Congo',
  HKG: 'Hong Kong',
  MAC: 'Macao',
  TWN: 'Taiwan',
  SYR: 'Syria',
  YEM: 'Yemen',
  LAO: 'Laos',
  SVK: 'Slovakia',
  KGZ: 'Kyrgyzstan',
  BRN: 'Brunei',
  BHS: 'Bahamas',
  GMB: 'Gambia',
  FSM: 'Micronesia',
  CIV: "Côte d'Ivoire",
  CPV: 'Cape Verde',
};

interface WbPage {
  total: number;
  lastupdated?: string;
}

interface WbValueRow {
  countryiso3code: string;
  date: string;
  value: number | null;
}

interface WbCountryRow {
  id: string;
  name: string;
  region: { id: string };
}

/** One observation: the value and the year it belongs to. */
interface Observation {
  year: number;
  value: number;
}

// ---------------------------------------------------------------------------
// Fetching
// ---------------------------------------------------------------------------

/**
 * The API answers `[pageMeta, rows]`. Retries a few times with backoff, because
 * a weekly unattended job that fails on one flaky connection is a job that
 * quietly stops working.
 */
async function fetchJson<T>(url: string): Promise<[WbPage, T[]]> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);

      const body = (await response.json()) as unknown;
      if (!Array.isArray(body) || body.length < 2 || !Array.isArray(body[1])) {
        // The API reports its own errors as a 200 with a `[{message:[...]}]`
        // body, so a bad series id looks like success until you read the shape.
        throw new Error(`unexpected response shape: ${JSON.stringify(body).slice(0, 200)}`);
      }
      return [body[0] as WbPage, body[1] as T[]];
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }

  throw new Error(`failed after 3 attempts: ${url}\n  ${String(lastError)}`);
}

/**
 * Newest non-null observation per entity, for one series.
 *
 * Chosen per entity rather than once for the whole series on purpose: North
 * America's latest CPI print is a year behind the other six regions, and a
 * single global "latest year" would blank it. This is why each rate label
 * carries its own year.
 */
function latestByEntity(rows: WbValueRow[]): Record<string, Observation> {
  const latest: Record<string, Observation> = {};

  for (const row of rows) {
    if (row.value === null) continue;
    const year = Number(row.date);
    const current = latest[row.countryiso3code];
    if (!current || year > current.year) {
      latest[row.countryiso3code] = { year, value: row.value };
    }
  }

  return latest;
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

/** "$33.1T" above a trillion, "$456B" below it. */
function money(value: number): string {
  return value >= 1e12 ? `$${(value / 1e12).toFixed(1)}T` : `$${Math.round(value / 1e9)}B`;
}

/** "$86,308" — per-capita figures are small enough to show in full. */
function perCapita(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

/** "2.1%" */
function percent(value: number): string {
  return `${value.toFixed(1)}%`;
}

/** "1.69B" above a billion, "384M" below it. */
function population(value: number): string {
  return value >= 1e9 ? `${(value / 1e9).toFixed(2)}B` : `${Math.round(value / 1e6)}M`;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const checkOnly = process.argv.includes('--check');

  const existing = JSON.parse(readFileSync(DATA_PATH, 'utf8')) as EconomicRegionsFile;
  const entities = [...Object.values(REGION_CODES), WORLD].join(';');

  // Six requests, one per series, each covering all eight entities at once.
  const observations = {} as Record<SeriesKey, Record<string, Observation>>;
  let lastUpdated = 'unknown';

  for (const [key, seriesId] of Object.entries(SERIES) as [SeriesKey, string][]) {
    const [page, rows] = await fetchJson<WbValueRow>(
      `${API}/country/${entities}/indicator/${seriesId}?format=json&date=${DATE_RANGE}&per_page=300`
    );
    observations[key] = latestByEntity(rows);
    if (page.lastupdated) lastUpdated = page.lastupdated;

    for (const code of [...Object.values(REGION_CODES), WORLD]) {
      if (!observations[key][code]) {
        throw new Error(`no non-null ${seriesId} value for ${code} in ${DATE_RANGE}`);
      }
    }
  }

  const world = observations.gdp[WORLD];
  const economies = await fetchEconomies(world.year);

  const regions = existing.regions.map((region) => {
    const code = REGION_CODES[region.id];
    if (!code) throw new Error(`region "${region.id}" has no World Bank code mapping`);

    const at = (key: SeriesKey): Observation => observations[key][code];

    const indicators: RegionIndicator[] = [
      { label: 'GDP (nominal)', value: money(at('gdp').value) },
      // The one computed figure on the card, disclosed in meta.note. It is
      // meaningful because the seven regions partition the world exactly.
      { label: 'Share of world GDP', value: percent((at('gdp').value / world.value) * 100) },
      { label: `Real GDP growth, ${at('growth').year}`, value: percent(at('growth').value) },
      { label: 'GDP per capita', value: perCapita(at('perCapita').value) },
      { label: `Inflation (CPI), ${at('inflation').year}`, value: percent(at('inflation').value) },
      { label: 'Population', value: population(at('population').value) },
      { label: 'Unemployment', value: percent(at('unemployment').value) },
    ];

    return { ...region, indicators, economies: economies[code] ?? [] };
  });

  const years = Object.values(observations).flatMap((series) =>
    Object.values(REGION_CODES).map((code) => series[code].year)
  );
  const newest = Math.max(...years);
  const vintage =
    years.every((year) => year === newest)
      ? `${newest}`
      : `${newest} unless a figure states otherwise`;

  const updated: EconomicRegionsFile = {
    ...existing,
    meta: { ...existing.meta, vintage },
    regions,
  };

  assertPinsUnchanged(existing, updated);

  // The committed file is exactly `JSON.stringify(…, null, 2)` plus a trailing
  // newline, so matching that keeps real figure changes the only diff.
  const serialized = `${JSON.stringify(updated, null, 2)}\n`;
  const unchanged = serialized === readFileSync(DATA_PATH, 'utf8');

  reportBlurbs(updated, observations, world);

  console.log(`\nWDI last updated upstream: ${lastUpdated}`);

  if (unchanged) {
    console.log('No change — figures already match the latest WDI release.');
    return;
  }

  if (checkOnly) {
    console.error('Figures differ from the latest WDI release (--check, nothing written).');
    process.exitCode = 1;
    return;
  }

  writeFileSync(DATA_PATH, serialized);
  console.log(`Updated ${DATA_PATH}`);
}

/**
 * Largest economies per region, by nominal GDP in the same year the regional
 * aggregates come from.
 *
 * Pinned to that single year rather than taking each country's newest available
 * print, so the list is internally comparable — mixing a 2025 figure with a
 * 2024 one could reorder two close neighbours. Countries with no print that year
 * simply drop out, which is why North America lists two economies rather than
 * three: Bermuda has no current-year value.
 */
async function fetchEconomies(year: number): Promise<Record<string, RegionEconomy[]>> {
  const [, countries] = await fetchJson<WbCountryRow>(`${API}/country?format=json&per_page=400`);

  // `region.id === "NA"` marks the aggregates themselves, not real countries.
  const regionOf: Record<string, string> = {};
  const nameOf: Record<string, string> = {};
  for (const country of countries) {
    if (!country.region || country.region.id === 'NA') continue;
    regionOf[country.id] = country.region.id;
    nameOf[country.id] = country.name;
  }

  const [, rows] = await fetchJson<WbValueRow>(
    `${API}/country/all/indicator/${SERIES.gdp}?format=json&date=${year}&per_page=400`
  );

  const ranked: Record<string, { name: string; value: number }[]> = {};
  for (const row of rows) {
    const region = regionOf[row.countryiso3code];
    if (row.value === null || !region) continue;
    const name = DISPLAY_NAMES[row.countryiso3code] ?? nameOf[row.countryiso3code];
    (ranked[region] ??= []).push({ name, value: row.value });
  }

  const economies: Record<string, RegionEconomy[]> = {};
  for (const [region, list] of Object.entries(ranked)) {
    economies[region] = list
      .sort((a, b) => b.value - a.value)
      .slice(0, ECONOMY_COUNT)
      .map((entry) => ({ name: entry.name, gdp: money(entry.value) }));
  }

  return economies;
}

/**
 * Refuses to write if any pin moved. Nothing in this script assigns to `pin`,
 * so tripping this means a spread went wrong or the upstream file was reordered
 * — either way the globe is at stake and stopping is cheaper than shipping.
 */
function assertPinsUnchanged(before: EconomicRegionsFile, after: EconomicRegionsFile): void {
  if (before.regions.length !== after.regions.length) {
    throw new Error('region count changed — refusing to write');
  }

  before.regions.forEach((region, index) => {
    const rewritten = after.regions[index];
    if (region.id !== rewritten.id) {
      throw new Error(`region order changed at index ${index} — refusing to write`);
    }
    if (JSON.stringify(region.pin) !== JSON.stringify(rewritten.pin)) {
      throw new Error(`pin for "${region.id}" changed — refusing to write`);
    }
  });
}

// ---------------------------------------------------------------------------
// Blurb staleness report (advisory — never edits prose)
// ---------------------------------------------------------------------------

/** Statistic-shaped tokens: "$14,406", "$2.3 trillion", "4.7%", "384 million". */
const STAT_TOKEN = /\$[\d,]+(?:\.\d+)?(?:\s*(?:trillion|billion|million))?|[\d.]+\s*%|[\d.]+\s*(?:trillion|billion|million)/gi;

const SUPERLATIVE = /fastest|slowest|highest|lowest|largest|smallest|most|biggest|wide margin|richest|poorest/i;

function tokenValue(token: string): number | null {
  const digits = Number(token.replace(/[$,%\s]|trillion|billion|million/gi, ''));
  if (!Number.isFinite(digits)) return null;

  if (/trillion/i.test(token)) return digits * 1e12;
  if (/billion/i.test(token)) return digits * 1e9;
  if (/million/i.test(token)) return digits * 1e6;
  return digits;
}

/**
 * Flags blurb numbers that no longer track the data, and re-tests the
 * comparative claims. Reports only: rewriting the prose is an editorial call,
 * and a script guessing at "the fastest-growing region" would be worse than a
 * human reading two lines of output.
 */
function reportBlurbs(
  file: EconomicRegionsFile,
  observations: Record<SeriesKey, Record<string, Observation>>,
  world: Observation
): void {
  const lines: string[] = [];

  // Whoever holds each superlative right now, so a claim can be checked at a glance.
  const leaders: string[] = [];
  for (const key of Object.keys(SERIES) as SeriesKey[]) {
    const ranked = Object.entries(REGION_CODES)
      .map(([id, code]) => ({ id, value: observations[key][code].value }))
      .sort((a, b) => b.value - a.value);
    leaders.push(`  ${key}: highest ${ranked[0].id} (${ranked[0].value.toFixed(1)}), lowest ${ranked[ranked.length - 1].id} (${ranked[ranked.length - 1].value.toFixed(1)})`);
  }

  for (const region of file.regions) {
    const code = REGION_CODES[region.id];
    const notes: string[] = [];

    // Everything a blurb could legitimately be quoting about this region.
    const known = [
      observations.gdp[code].value,
      (observations.gdp[code].value / world.value) * 100,
      observations.growth[code].value,
      observations.perCapita[code].value,
      observations.inflation[code].value,
      observations.population[code].value,
      observations.unemployment[code].value,
      observations.gdp[WORLD].value,
      observations.perCapita[WORLD].value,
      observations.population[WORLD].value,
      (observations.population[code].value / observations.population[WORLD].value) * 100,
    ];

    for (const token of region.blurb.match(STAT_TOKEN) ?? []) {
      const value = tokenValue(token);
      if (value === null) continue;
      // 1% relative tolerance absorbs the rounding the blurb itself does.
      const matches = known.some((candidate) => Math.abs(candidate - value) <= Math.abs(candidate) * 0.01);
      if (!matches) notes.push(`    "${token}" no longer matches any current figure`);
    }

    if (SUPERLATIVE.test(region.blurb)) {
      notes.push('    makes a comparative claim — re-check against the leaders above');
    }

    if (notes.length > 0) lines.push(`  ${region.id}`, ...notes);
  }

  console.log('\nBlurb check (prose is never edited automatically)');
  console.log('  Current leaders per series:');
  console.log(leaders.join('\n'));

  if (lines.length === 0) {
    console.log('  All blurbs consistent with the refreshed figures.');
  } else {
    console.log('\n  Needs a human read:');
    console.log(lines.join('\n'));
  }
}

main().catch((error: unknown) => {
  // Nothing has been written at this point — a failed run leaves the last good
  // data in place rather than shipping a half-refreshed file.
  console.error(`\nRefresh failed, no changes written.\n${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
