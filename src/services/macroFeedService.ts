import { z } from 'zod';

export interface MacroSnapshot {
  asOfDate: string;
  fedFunds: { lower: number; upper: number; mid: number };
  dotPlot: { y2026: number; y2027: number; y2028: number; y2029: number; longerRun: number };
  previousDotPlot?: { y2026: number; y2027: number; y2028: number; y2029: number; longerRun: number };
  treasuryYields: { y2: number; y10: number; y20: number };
  marketIndices: { sp500: number; vix: number };
  macro: {
    pce2026: number;
    corePce2026: number;
    pce2027: number;
    corePce2027: number;
    gdp2026: number;
    gdp2027: number;
  };
  sourceStatus: 'live' | 'fallback_cached';
}

const dotPlotSchema = z.object({
  y2026: z.number().finite().min(0).max(15),
  y2027: z.number().finite().min(0).max(15),
  y2028: z.number().finite().min(0).max(15),
  y2029: z.number().finite().min(0).max(15),
  longerRun: z.number().finite().min(0).max(15),
});

/**
 * Runtime gate for committed snapshots. The sync script parses fetched data
 * through this schema before writing latest.json, so a malformed FRED payload
 * fails loudly instead of being committed and shipped in SSR HTML.
 */
export const macroSnapshotSchema = z.object({
  asOfDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'asOfDate must be YYYY-MM-DD'),
  fedFunds: z
    .object({
      lower: z.number().finite().min(0).max(20),
      upper: z.number().finite().min(0).max(20),
      mid: z.number().finite().min(0).max(20),
    })
    .refine((v) => v.lower <= v.upper, 'fedFunds.lower must be <= upper')
    .refine((v) => v.mid >= v.lower - 1e-9 && v.mid <= v.upper + 1e-9, 'fedFunds.mid must be within [lower, upper]'),
  dotPlot: dotPlotSchema,
  previousDotPlot: dotPlotSchema.optional(),
  treasuryYields: z.object({
    y2: z.number().finite().min(0).max(20),
    y10: z.number().finite().min(0).max(20),
    y20: z.number().finite().min(0).max(20),
  }),
  marketIndices: z.object({
    sp500: z.number().finite().positive().max(50000),
    vix: z.number().finite().min(0).max(200),
  }),
  macro: z.object({
    pce2026: z.number().finite().min(-20).max(30),
    corePce2026: z.number().finite().min(-20).max(30),
    pce2027: z.number().finite().min(-20).max(30),
    corePce2027: z.number().finite().min(-20).max(30),
    gdp2026: z.number().finite().min(-20).max(30),
    gdp2027: z.number().finite().min(-20).max(30),
  }),
  sourceStatus: z.enum(['live', 'fallback_cached']),
});

export function parseMacroSnapshot(value: unknown): MacroSnapshot {
  return macroSnapshotSchema.parse(value) as MacroSnapshot;
}

/** Full-content equality for idempotent sync writes (every field counts). */
export function snapshotsContentEqual(a: MacroSnapshot, b: MacroSnapshot): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Data equality ignoring `asOfDate` so unchanged live data does not bump dates. */
export function snapshotsDataEqual(a: MacroSnapshot, b: MacroSnapshot): boolean {
  return (
    a.sourceStatus === b.sourceStatus &&
    JSON.stringify(a.fedFunds) === JSON.stringify(b.fedFunds) &&
    JSON.stringify(a.dotPlot) === JSON.stringify(b.dotPlot) &&
    JSON.stringify(a.previousDotPlot ?? null) === JSON.stringify(b.previousDotPlot ?? null) &&
    JSON.stringify(a.treasuryYields) === JSON.stringify(b.treasuryYields) &&
    JSON.stringify(a.marketIndices) === JSON.stringify(b.marketIndices) &&
    JSON.stringify(a.macro) === JSON.stringify(b.macro)
  );
}

/**
 * Keep previousDotPlot meaningful: when the dot path moves, the previously
 * committed path becomes the "previous" series shown in the chart. Without
 * rotation it would stay frozen at whatever the seed snapshot contained.
 */
export function rotatePreviousDotPlot(next: MacroSnapshot, fallback: MacroSnapshot): MacroSnapshot {
  const moved = JSON.stringify(next.dotPlot) !== JSON.stringify(fallback.dotPlot);
  return {
    ...next,
    previousDotPlot: moved ? { ...fallback.dotPlot } : (fallback.previousDotPlot ?? { ...fallback.dotPlot }),
  };
}

function finiteInRange(value: number | null | undefined, min: number, max: number): value is number {
  return value != null && Number.isFinite(value) && value >= min && value <= max;
}

export const FRED_SERIES = {
  fedFundsUpper: 'DFEDTARU',
  fedFundsLower: 'DFEDTARL',
  fedFundsLongerRun: 'FEDTARMDLR',
  dotMedian: 'FEDTARMD',
  pceMedian: 'PCECTPIMD',
  corePceMedian: 'JCXFEMD',
  gdpMedian: 'GDPC1MD',
  treasury2Y: 'DGS2',
  treasury10Y: 'DGS10',
  treasury20Y: 'DGS20',
  sp500: 'SP500',
  vix: 'VIXCLS',
} as const;

export type FredSeriesKey = keyof typeof FRED_SERIES;
type AnnualProjectionKey = 'pceMedian' | 'corePceMedian' | 'gdpMedian';

export interface FredObservation {
  date?: string;
  value?: string | number;
}

export interface ParsedObservation {
  value: number;
  date: string | null;
}

export function parseFirstValidObservationWithDate(
  observations: FredObservation[],
): ParsedObservation | null {
  for (const obs of observations) {
    if (obs.value === undefined || obs.value === null) continue;
    const raw = String(obs.value).trim();
    if (raw === '.') continue;
    const num = Number(raw);
    if (Number.isFinite(num)) {
      const date = obs.date && /^\d{4}-\d{2}-\d{2}$/.test(obs.date) ? obs.date : null;
      return { value: num, date };
    }
  }
  return null;
}

export function parseFirstValidObservation(observations: FredObservation[]): number | null {
  return parseFirstValidObservationWithDate(observations)?.value ?? null;
}

export type DotPlotYear = 2026 | 2027 | 2028 | 2029;

export interface SepMacroProjections {
  pce?: Partial<Record<DotPlotYear, number>>;
  corePce?: Partial<Record<DotPlotYear, number>>;
  gdp?: Partial<Record<DotPlotYear, number>>;
}

export type SnapshotValues = Partial<Record<FredSeriesKey, number | null>> & {
  dotPlotByYear?: Partial<Record<DotPlotYear, number>>;
  macroByYear?: SepMacroProjections;
};

/**
 * FEDTARMD is the annual SEP median path: one observation per projection
 * year (observation_date = "2027-01-01" etc.). With sort_order=desc the
 * first row is the LAST projection year (2029), so values must be mapped
 * by year — never take the first valid observation as a single year.
 */
export function parseProjectionByYear(observations: FredObservation[]): Partial<Record<DotPlotYear, number>> {
  const out: Partial<Record<DotPlotYear, number>> = {};
  for (const obs of observations) {
    if (!obs.date) continue;
    const year = Number(obs.date.slice(0, 4));
    if (year !== 2026 && year !== 2027 && year !== 2028 && year !== 2029) continue;
    if (obs.value === undefined || obs.value === null) continue;
    const raw = String(obs.value).trim();
    if (raw === '.') continue;
    const num = Number(raw);
    if (Number.isFinite(num) && num >= -20 && num <= 30) out[year as DotPlotYear] = num;
  }
  return out;
}

/** Backwards-compatible alias used by dot-plot callers/tests. */
export const parseDotPlotByYear = parseProjectionByYear;

export function buildSnapshotFromValues(
  values: SnapshotValues,
  fallback: MacroSnapshot,
  asOfDate: string,
): MacroSnapshot {
  const upper = values.fedFundsUpper;
  const lower = values.fedFundsLower;
  const hasFedFunds =
    finiteInRange(upper, 0, 20) && finiteInRange(lower, 0, 20) && (upper as number) >= (lower as number);

  // Start from fallback copies and apply every fresh field independently:
  // one failed FRED series must not discard other freshly fetched series.
  const next: MacroSnapshot = {
    ...fallback,
    asOfDate: fallback.asOfDate,
    fedFunds: { ...fallback.fedFunds },
    dotPlot: { ...fallback.dotPlot },
    treasuryYields: { ...fallback.treasuryYields },
    marketIndices: { ...fallback.marketIndices },
    macro: { ...fallback.macro },
    sourceStatus: 'fallback_cached',
  };
  let hasFresh = false;

  if (hasFedFunds) {
    next.fedFunds = { lower: lower as number, upper: upper as number, mid: ((upper as number) + (lower as number)) / 2 };
    hasFresh = true;
  }
  if (values.dotPlotByYear) {
    const byYear = values.dotPlotByYear;
    if (finiteInRange(byYear[2026], 0, 15)) { next.dotPlot.y2026 = byYear[2026] as number; hasFresh = true; }
    if (finiteInRange(byYear[2027], 0, 15)) { next.dotPlot.y2027 = byYear[2027] as number; hasFresh = true; }
    if (finiteInRange(byYear[2028], 0, 15)) { next.dotPlot.y2028 = byYear[2028] as number; hasFresh = true; }
    if (finiteInRange(byYear[2029], 0, 15)) { next.dotPlot.y2029 = byYear[2029] as number; hasFresh = true; }
  }
  if (finiteInRange(values.fedFundsLongerRun, 0, 15)) {
    next.dotPlot.longerRun = values.fedFundsLongerRun as number;
    hasFresh = true;
  }
  const pce = values.macroByYear?.pce;
  const corePce = values.macroByYear?.corePce;
  const gdp = values.macroByYear?.gdp;
  if (finiteInRange(pce?.[2026], -20, 30)) { next.macro.pce2026 = pce![2026] as number; hasFresh = true; }
  if (finiteInRange(pce?.[2027], -20, 30)) { next.macro.pce2027 = pce![2027] as number; hasFresh = true; }
  if (finiteInRange(corePce?.[2026], -20, 30)) { next.macro.corePce2026 = corePce![2026] as number; hasFresh = true; }
  if (finiteInRange(corePce?.[2027], -20, 30)) { next.macro.corePce2027 = corePce![2027] as number; hasFresh = true; }
  if (finiteInRange(gdp?.[2026], -20, 30)) { next.macro.gdp2026 = gdp![2026] as number; hasFresh = true; }
  if (finiteInRange(gdp?.[2027], -20, 30)) { next.macro.gdp2027 = gdp![2027] as number; hasFresh = true; }
  if (finiteInRange(values.treasury2Y, 0, 20)) { next.treasuryYields.y2 = values.treasury2Y as number; hasFresh = true; }
  if (finiteInRange(values.treasury10Y, 0, 20)) { next.treasuryYields.y10 = values.treasury10Y as number; hasFresh = true; }
  if (finiteInRange(values.treasury20Y, 0, 20)) { next.treasuryYields.y20 = values.treasury20Y as number; hasFresh = true; }
  if (finiteInRange(values.sp500, 0, 50000)) { next.marketIndices.sp500 = values.sp500 as number; hasFresh = true; }
  if (finiteInRange(values.vix, 0, 200)) { next.marketIndices.vix = values.vix as number; hasFresh = true; }

  if (hasFresh) {
    const candidate: MacroSnapshot = { ...next, sourceStatus: 'live' };
    next.sourceStatus = 'live';
    next.asOfDate =
      fallback.sourceStatus === 'live' && snapshotsDataEqual(candidate, fallback)
        ? fallback.asOfDate
        : asOfDate;
  } else {
    next.asOfDate = fallback.asOfDate;
    next.sourceStatus = 'fallback_cached';
  }
  return next;
}

export interface FetchMacroOptions {
  apiKey?: string;
  fallback: MacroSnapshot;
  fetchFn?: typeof fetch;
  timeoutMs?: number;
  asOfDate?: string;
}

function fredUrl(seriesId: string, apiKey: string): string {
  const params = new URLSearchParams({
    series_id: seriesId,
    api_key: apiKey,
    file_type: 'json',
    sort_order: 'desc',
    limit: '5',
  });
  return `https://api.stlouisfed.org/fred/series/observations?${params.toString()}`;
}

async function fetchSeriesObservations(
  seriesId: string,
  apiKey: string,
  fetchFn: typeof fetch,
  timeoutMs: number,
): Promise<FredObservation[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(fredUrl(seriesId, apiKey), { signal: controller.signal });
    if (!res.ok) throw new Error(`FRED ${seriesId} HTTP ${res.status}`);
    const json = (await res.json()) as { observations?: FredObservation[] };
    return json.observations ?? [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSeriesValue(
  seriesId: string,
  apiKey: string,
  fetchFn: typeof fetch,
  timeoutMs: number,
): Promise<number | null> {
  const observations = await fetchSeriesObservations(seriesId, apiKey, fetchFn, timeoutMs);
  return parseFirstValidObservation(observations);
}

export async function fetchMacroSnapshot(options: FetchMacroOptions): Promise<MacroSnapshot> {
  const { apiKey, fallback } = options;
  const fallbackAsOfDate = options.asOfDate ?? fallback.asOfDate;
  if (!apiKey) return { ...fallback, sourceStatus: 'fallback_cached' };

  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;
  const entries = Object.entries(FRED_SERIES) as Array<[FredSeriesKey, string]>;

  const values: SnapshotValues = {};
  const annualKeys = new Set<FredSeriesKey>(['dotMedian', 'pceMedian', 'corePceMedian', 'gdpMedian']);
  const dailyDateKeys = new Set<FredSeriesKey>([
    'fedFundsUpper',
    'fedFundsLower',
    'treasury2Y',
    'treasury10Y',
    'treasury20Y',
    'sp500',
    'vix',
  ]);
  const observedDates: string[] = [];
  await Promise.all(
    entries.map(async ([key, seriesId]) => {
      try {
        if (annualKeys.has(key)) {
          const observations = await fetchSeriesObservations(seriesId, apiKey, fetchFn, timeoutMs);
          const parsed = parseProjectionByYear(observations);
          if (key === 'dotMedian') values.dotPlotByYear = parsed;
          else {
            const macroKey: AnnualProjectionKey = key as AnnualProjectionKey;
            const field = macroKey === 'pceMedian' ? 'pce' : macroKey === 'corePceMedian' ? 'corePce' : 'gdp';
            values.macroByYear = { ...values.macroByYear, [field]: parsed };
          }
        } else if (dailyDateKeys.has(key)) {
          const observations = await fetchSeriesObservations(seriesId, apiKey, fetchFn, timeoutMs);
          const parsed = parseFirstValidObservationWithDate(observations);
          values[key] = parsed?.value ?? null;
          if (parsed?.date) observedDates.push(parsed.date);
        } else {
          values[key] = await fetchSeriesValue(seriesId, apiKey, fetchFn, timeoutMs);
        }
      } catch {
        if (!annualKeys.has(key)) values[key] = null;
      }
    }),
  );
  const asOfDate = observedDates.length > 0 ? observedDates.sort().at(-1)! : fallbackAsOfDate;
  return buildSnapshotFromValues(values, fallback, asOfDate);
}
