import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatIndexValue,
  formatPct,
  formatSignedPct,
  formatSignedPp,
  formatUsd,
  formatUtcTimestamp,
  getLocalizedPath,
  t,
} from '../../i18n/format';
import type { Locale, TranslationDictionary } from '../../i18n/types';
import { buildAllocationViewModel, effectiveRates, estimateCashAnnualIncome } from '../../services/allocationService';
import { buildBondComparison, buildBondComparisonRows } from '../../services/bondDecisionService';
import { buildCashLadderViewModel } from '../../services/cashLadderService';
import { buildCopyReport } from '../../services/exportService';
import type { MacroSnapshot } from '../../services/macroFeedService';
import type { MarketBrief } from '../../services/briefService';
import { parseScenario, serializeScenario, type ScenarioState } from '../../services/urlStateService';
import { createInitialState, transitionState, type AppState } from '../store/useDotWayStore';
import { AllocationTable, type AllocationRow } from './AllocationTable';
import { BondComparePanel, type BondScenarioRow } from './BondComparePanel';
import { FloatingRateDock, type DockRanges } from './FloatingRateDock';
import { HeaderActionBar } from './HeaderActionBar';
import { HeroVerdict } from './HeroVerdict';
import { LocaleSwitcher } from './LocaleSwitcher';
import { MacroCharts } from './MacroCharts';
import { SeoFaqSection } from './SeoFaqSection';

export interface DotWayAppProps {
  locale: Locale;
  dict: TranslationDictionary;
  currentPath: string;
  snapshot: MacroSnapshot;
  brief: MarketBrief;
  ranges: DockRanges;
  initialBond?: ScenarioState['selectedBond'];
}

const BUDGET_PRESETS = [1000, 10000, 50000, 100000];
const LOSS_PRESETS = [5, 15, 25, 35];
const COMPARE_BOND_KEYS = ['TLT', 'IEF', 'AGG'] as const;
/** localStorage key for the save/restore scenario feature (Track B4). */
const SCENARIO_STORAGE_KEY = 'dotway-scenario-v1';

/* Table dots stay in the hero summary families: cash slate, equities blue, hedge gold. */
const CATEGORY_DOT_COLORS: Record<string, string> = {
  shortCash: '#64748B',
  valueEquity: '#1D4ED8',
  inflationHedge: '#D97706',
  growthEquity: '#6366F1',
  floatingBond: '#0F766E',
  longBonds: '#334155',
};

export function DotWayApp(props: DotWayAppProps) {
  const { dict } = props;
  const officialDot = useMemo(
    () => ({ y2027: props.snapshot.dotPlot.y2027, y2028: props.snapshot.dotPlot.y2028 }),
    [props.snapshot.dotPlot.y2027, props.snapshot.dotPlot.y2028],
  );
  const initial = useMemo(
    () =>
      createInitialState(
        props.locale,
        props.snapshot.fedFunds.mid,
        props.initialBond ? { selectedBond: props.initialBond } : {},
        officialDot,
      ),
    [props.locale, props.initialBond, props.snapshot.fedFunds.mid, officialDot],
  );
  const [state, setState] = useState<AppState>(initial);
  const dispatch = (action: Parameters<typeof transitionState>[1]) =>
    setState((prev) => transitionState(prev, action));

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastFrame = useRef<number | null>(null);
  const toastVisible = useRef(false);
  const hydrated = useRef(false);
  const themeSynced = useRef(false);

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    if (toastFrame.current !== null) {
      cancelAnimationFrame(toastFrame.current);
      toastFrame.current = null;
    }
    if (toastVisible.current) {
      setToast(null);
      toastFrame.current = requestAnimationFrame(() => {
        toastFrame.current = null;
        toastVisible.current = true;
        setToast(message);
      });
    } else {
      toastVisible.current = true;
      setToast(message);
    }
    toastTimer.current = setTimeout(() => {
      toastVisible.current = false;
      setToast(null);
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (toastFrame.current !== null) cancelAnimationFrame(toastFrame.current);
    };
  }, []);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const partial = parseScenario(window.location.search);
    if (Object.keys(partial).length > 0) {
      setState((prev) => transitionState(prev, { type: 'HYDRATE', partial }));
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const qs = serializeScenario(state, officialDot);
      const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      const current = `${window.location.pathname}${window.location.search}`;
      if (url !== current) window.history.replaceState(null, '', url);
    }, 150);
    return () => clearTimeout(timer);
  }, [state, officialDot]);

  useEffect(() => {
    // First run: adopt the theme the pre-paint script already applied (storage / system),
    // then keep document + storage in sync with state afterwards.
    if (!themeSynced.current) {
      themeSynced.current = true;
      const applied = document.documentElement.getAttribute('data-theme');
      if ((applied === 'dark' || applied === 'light') && applied !== state.theme) {
        setState((prev) => ({ ...prev, theme: applied }));
        return;
      }
    }
    document.documentElement.setAttribute('data-theme', state.theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', state.theme === 'dark' ? '#0B1220' : '#F6F8FA');
    try {
      localStorage.setItem('dotway-theme', state.theme);
    } catch {
      // storage unavailable (private mode / blocked cookies)
    }
  }, [state.theme]);

  const eff = effectiveRates(state, { y2027: props.snapshot.dotPlot.y2027, y2028: props.snapshot.dotPlot.y2028 });
  const allocationVM = useMemo(
    () => buildAllocationViewModel(eff.r2027, eff.r2028, state.investBudgetUsd, props.snapshot.fedFunds.mid),
    [eff.r2027, eff.r2028, state.investBudgetUsd, props.snapshot.fedFunds.mid],
  );
  const bondVM = useMemo(
    () =>
      buildBondComparison({
        bondKey: state.selectedBond,
        destKey: state.switchDest,
        lossPct: state.currentLossPct,
        customSellPct: state.customSellPct,
        bondYieldDelta2YBp: state.bondYieldDelta2YBp,
        bondShockBp: state.bondShockBp,
        r2027: eff.r2027,
        r2028: eff.r2028,
        currentFedMid: props.snapshot.fedFunds.mid,
        baselineDot2027: props.snapshot.dotPlot.y2027,
      }),
    [state.selectedBond, state.switchDest, state.currentLossPct, state.customSellPct, state.bondYieldDelta2YBp, state.bondShockBp, eff.r2027, eff.r2028, props.snapshot.fedFunds.mid, props.snapshot.dotPlot.y2027],
  );
  // "Compare all three": each bond gets its own recommended sale under the
  // shared scenario inputs; only computed while the toggle is on.
  const bondCompareRows = useMemo(() => {
    if (!state.compareAll) return [];
    return buildBondComparisonRows({
      destKey: state.switchDest,
      lossPct: state.currentLossPct,
      bondYieldDelta2YBp: state.bondYieldDelta2YBp,
      bondShockBp: state.bondShockBp,
      r2027: eff.r2027,
      r2028: eff.r2028,
      currentFedMid: props.snapshot.fedFunds.mid,
      baselineDot2027: props.snapshot.dotPlot.y2027,
      bondKeys: COMPARE_BOND_KEYS,
    });
  }, [state.compareAll, state.switchDest, state.currentLossPct, state.bondYieldDelta2YBp, state.bondShockBp, eff.r2027, eff.r2028, props.snapshot.fedFunds.mid, props.snapshot.dotPlot.y2027]);

  const prevWeightsRef = useRef(allocationVM.weights);
  const [changedKeys, setChangedKeys] = useState<Set<string>>(() => new Set());
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const prev = prevWeightsRef.current;
    const nextChanged = new Set(
      allocationVM.keys.filter((key) => prev[key] !== allocationVM.weights[key]),
    );
    prevWeightsRef.current = allocationVM.weights;
    if (nextChanged.size === 0) return;
    setChangedKeys(nextChanged);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => {
      highlightTimer.current = null;
      setChangedKeys(new Set());
    }, 260);
  }, [allocationVM.keys, allocationVM.weights]);
  useEffect(() => {
    return () => {
      if (highlightTimer.current) clearTimeout(highlightTimer.current);
    };
  }, []);

  const verdictCopy = dict.verdicts[allocationVM.verdictKey];
  const verdictTone = allocationVM.verdictKey === 'rebuild_bonds' ? 'favorable' : 'caution';

  const allocationRows: AllocationRow[] = allocationVM.keys.map((key) => {
    const category = dict.allocation.categories[key];
    const vs = allocationVM.vs6040[key];
    return {
      name: category.name,
      tickers: category.tickers,
      weight: allocationVM.weights[key],
      amountFormatted: formatUsd(allocationVM.amounts[key], props.locale),
      vsFormatted: formatSignedPp(vs),
      vsClass: vs > 0 ? 'pos' : vs < 0 ? 'neg' : 'neu',
      changed: changedKeys.has(key),
      dotColor: CATEGORY_DOT_COLORS[key] ?? '#94A3B8',
    };
  });

  const bondScenarioLabel = (kind: BondScenarioRow['kind']) =>
    kind === 'recommended' ? dict.bond.recommended : kind === 'custom' ? dict.bond.customPartial : dict.bond.fullSale;

  const bondRows: BondScenarioRow[] = bondVM.scenarios.map((scenario) => ({
    kind: scenario.kind,
    label: bondScenarioLabel(scenario.kind),
    sellPct: scenario.sellPct,
    keepFormatted: formatUsd(scenario.result.keepValue, props.locale),
    switchFormatted: formatUsd(scenario.result.sellValue, props.locale),
    projectedFormatted: formatUsd(scenario.result.value2Y, props.locale),
    netFormatted: formatSignedPct(scenario.result.net2YPct, 1),
    netClass: scenario.result.net2YPct >= 0 ? 'pos' : 'neg',
    lockedFormatted: formatUsd(scenario.result.lockedLoss, props.locale),
    stressFormatted: `${scenario.result.netStressPct < 0 ? '▼' : '▲'} ${formatSignedPct(scenario.result.netStressPct, 1)}`,
    stressClass: scenario.result.netStressPct < 0 ? 'neg' : scenario.result.netStressPct > 0 ? 'pos' : 'neu',
    recommended: scenario.kind === 'recommended',
  }));

  const bondCompareFormatted = bondCompareRows.map((row) => ({
    bondKey: row.bondKey,
    ytmFormatted: formatPct(row.ytmPct),
    durationFormatted: row.duration.toFixed(1),
    recSellFormatted: `${row.recommendedPct}%`,
    net2YFormatted: formatSignedPct(row.net2YPct, 1),
    net2YClass: (row.net2YPct >= 0 ? 'pos' : 'neg') as 'pos' | 'neg',
    stressFormatted: `${row.netStressPct < 0 ? '▼' : '▲'} ${formatSignedPct(row.netStressPct, 1)}`,
    stressClass: (row.netStressPct < 0 ? 'neg' : row.netStressPct > 0 ? 'pos' : 'neu') as 'pos' | 'neg' | 'neu',
  }));

  const taxNote = state.taxScope === 'taxable' ? dict.bond.taxNoteTaxable : dict.bond.taxNoteDeferred;

  // Track A1: cash alternative disclosure (2Y Treasury as T-bill proxy).
  const cashAltNote = t(props.locale, dict.allocation.cashAltNote, {
    y2: formatPct(props.snapshot.treasuryYields.y2),
    income: formatUsd(
      estimateCashAnnualIncome(state.investBudgetUsd, allocationVM.weights.shortCash, props.snapshot.treasuryYields.y2),
      props.locale,
    ),
  });

  // Track A4: formula-basis disclosure (inputs → hike pressure → rules).
  const basisLines = [
    t(props.locale, dict.allocation.basisInputs, {
      r27: eff.r2027.toFixed(3),
      r28: eff.r2028.toFixed(3),
      ffr: props.snapshot.fedFunds.mid.toFixed(3),
      pressure: allocationVM.hikePressure,
    }),
    dict.allocation.basisRuleHigh,
    dict.allocation.basisRuleMid,
    dict.allocation.basisRuleLow,
  ];

  // Track B3: cash-yield ladder from the snapshot's actual 2/10/20Y rates.
  const ladderRows = useMemo(
    () =>
      buildCashLadderViewModel({
        y2: props.snapshot.treasuryYields.y2,
        y10: props.snapshot.treasuryYields.y10,
        y20: props.snapshot.treasuryYields.y20,
        budgetUsd: state.investBudgetUsd,
      }).rows.map((row) => ({
        tenorLabel: row.tenorLabel,
        yieldFormatted: formatPct(row.yieldPct),
        incomeFormatted: formatUsd(row.incomeUsd, props.locale),
      })),
    [props.snapshot.treasuryYields.y2, props.snapshot.treasuryYields.y10, props.snapshot.treasuryYields.y20, state.investBudgetUsd, props.locale],
  );

  const summaryLine =
    state.rateMode === 'custom'
      ? t(props.locale, dict.dock.summaryCustom, { r27: eff.r2027.toFixed(3), r28: eff.r2028.toFixed(3) })
      : `${dict.dock.summaryOfficial} · 2027 ${formatPct(props.snapshot.dotPlot.y2027, 3)} · 2028 ${formatPct(props.snapshot.dotPlot.y2028, 3)}`;

  const dotChart = useMemo(() => {
    const previousDot = props.snapshot.previousDotPlot ?? props.snapshot.dotPlot;
    return {
      labels: ['2026', '2027', '2028', '2029', dict.charts.longerRun],
      dec: [
        props.snapshot.dotPlot.y2026,
        props.snapshot.dotPlot.y2027,
        props.snapshot.dotPlot.y2028,
        props.snapshot.dotPlot.y2029,
        props.snapshot.dotPlot.longerRun,
      ],
      sep: [previousDot.y2026, previousDot.y2027, previousDot.y2028, previousDot.y2029, previousDot.longerRun],
      custom:
        state.rateMode === 'custom'
          ? [props.snapshot.fedFunds.mid, eff.r2027, eff.r2028, props.snapshot.dotPlot.y2029, props.snapshot.dotPlot.longerRun]
          : null,
    };
  }, [dict, props.snapshot, state.rateMode, eff.r2027, eff.r2028]);

  const compareChart = useMemo(
    () => ({
      labels: allocationVM.compare.labels.map((key) => dict.allocation.categories[key].shortName),
      dotway: allocationVM.compare.dotway,
      traditional: allocationVM.compare.traditional,
    }),
    [allocationVM, dict],
  );

  const briefCopy = props.brief.locales[props.locale];
  const briefMeta = `${t(props.locale, dict.brief.updatedAt, { time: formatUtcTimestamp(props.brief.updatedAt) })} · ${
    props.brief.modelUsed === 'rule_fallback' ? dict.brief.modelRule : dict.brief.modelAi
  }`;
  const officialSummary = useMemo(
    () =>
      buildAllocationViewModel(
        props.snapshot.dotPlot.y2027,
        props.snapshot.dotPlot.y2028,
        10000,
        props.snapshot.fedFunds.mid,
      ).summary,
    [props.snapshot.fedFunds.mid, props.snapshot.dotPlot.y2027, props.snapshot.dotPlot.y2028],
  );
  const faqParams = useMemo(
    () => ({
      r2027: props.snapshot.dotPlot.y2027.toFixed(2),
      r2028: props.snapshot.dotPlot.y2028.toFixed(2),
      cash: officialSummary.cash,
      equities: officialSummary.equities,
      hedgesBonds: officialSummary.hedgesBonds,
    }),
    [props.snapshot.dotPlot.y2027, props.snapshot.dotPlot.y2028, officialSummary],
  );

  const copyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
      return;
    } catch {
      // clipboard API unavailable (permissions/insecure context): legacy fallback.
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      showToast(ok ? message : dict.nav.copyFailed);
    } catch {
      showToast(dict.nav.copyFailed);
    }
  };

  const handleShare = () => {
    const qs = serializeScenario(state, officialDot);
    const url = `${window.location.origin}${window.location.pathname}${qs ? '?' : ''}${qs}`;
    void copyText(url, dict.nav.linkCopied);
  };

  // Track B4: local scenario save/restore (no network, browser-only storage).
  const [hasSavedScenario, setHasSavedScenario] = useState(false);
  useEffect(() => {
    try {
      setHasSavedScenario(window.localStorage.getItem(SCENARIO_STORAGE_KEY) !== null);
    } catch {
      setHasSavedScenario(false);
    }
  }, []);
  const handleSaveScenario = () => {
    try {
      window.localStorage.setItem(SCENARIO_STORAGE_KEY, serializeScenario(state, officialDot));
      setHasSavedScenario(true);
      showToast(dict.dock.scenarioSaved);
    } catch {
      showToast(dict.nav.copyFailed);
    }
  };
  const handleRestoreScenario = () => {
    try {
      const raw = window.localStorage.getItem(SCENARIO_STORAGE_KEY);
      const partial = raw ? parseScenario(raw) : {};
      if (!raw || Object.keys(partial).length === 0) {
        showToast(dict.dock.noSavedScenario);
        return;
      }
      setState((prev) => transitionState(prev, { type: 'HYDRATE', partial }));
      showToast(dict.dock.scenarioRestored);
    } catch {
      showToast(dict.dock.noSavedScenario);
    }
  };

  const handleCopyPlan = () => {
    const report = buildCopyReport({
      title: dict.export.reportTitle,
      buyPlanHeading: t(props.locale, dict.export.buyPlan, { budget: formatUsd(state.investBudgetUsd, props.locale) }),
      bondPlanHeading: dict.export.bondPlan,
      scenarioLine: t(props.locale, dict.export.scenario, { r27: eff.r2027.toFixed(3), r28: eff.r2028.toFixed(3) }),
      allocationRows: allocationVM.keys.map((key) => ({
        name: dict.allocation.categories[key].name,
        weightPct: allocationVM.weights[key],
        amountUsd: allocationVM.amounts[key],
      })),
      bondRows: bondVM.scenarios.map((scenario) => ({
        label: bondScenarioLabel(scenario.kind),
        sellPct: scenario.sellPct,
        value2YUsd: scenario.result.value2Y,
        netPct: scenario.result.net2YPct,
      })),
      formatUsd: (value) => formatUsd(value, props.locale),
    });
    void copyText(report, dict.nav.copied);
  };

  const freshnessLabel = `${t(props.locale, dict.freshness.updatedAgo, { date: props.snapshot.asOfDate })} · ${
    props.snapshot.sourceStatus === 'live' ? dict.freshness.live : dict.freshness.cached
  }`;

  return (
    <div className="dw-wrap">
      <div className="dw-topbar">
        <header className="dw-header">
          <span className="dw-brand-dual">
            <a className="dw-service-link" href={getLocalizedPath('/', props.locale)} draggable={false}>
              <img
                className="dw-service-logo"
                src="/favicon.svg"
                width={32}
                height={32}
                alt=""
                draggable={false}
              />
              <span className="dw-logo">
                Dot<span>Way</span>
              </span>
            </a>
          </span>
          <span className="neu" style={{ fontSize: 12, fontWeight: 600 }}>{dict.nav.brandTagline}</span>
          <span className="spacer" />
          <LocaleSwitcher dict={dict} locale={props.locale} currentPath={props.currentPath} />
          <button
            type="button"
            className="btn theme-toggle-btn"
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            aria-pressed={state.theme === 'dark'}
            aria-label={dict.nav.themeToggle}
            title={dict.nav.themeToggle}
          >
            {state.theme === 'light' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            )}
          </button>
        </header>
        <HeaderActionBar
          regionLabel={dict.nav.actionBarLabel}
          freshnessLabel={freshnessLabel}
          shareLabel={dict.nav.shareScenario}
          copyPlanLabel={dict.nav.copyUsdPlan}
          onShare={handleShare}
          onCopyPlan={handleCopyPlan}
        />
      </div>

      <main id="main-content" tabIndex={-1}>
        <FloatingRateDock
        dict={dict}
        state={state}
        ranges={props.ranges}
        summaryLine={summaryLine}
        onSetMode={(mode) => dispatch({ type: 'SET_MODE', mode })}
        onRateChange={(field, value) => dispatch({ type: 'SET_RATE', field, value })}
        onBondSliderChange={(field, value) => dispatch({ type: 'SET_BOND_SLIDER', field, value })}
        onToggleDock={() => dispatch({ type: 'TOGGLE_DOCK' })}
        onReset={() => dispatch({ type: 'SET_MODE', mode: 'dotplot' })}
        onSaveScenario={handleSaveScenario}
        onRestoreScenario={handleRestoreScenario}
        hasSavedScenario={hasSavedScenario}
      />

      <HeroVerdict
        dict={dict}
        verdict={{ badge: verdictCopy.badge, title: verdictCopy.title, body: verdictCopy.body, tone: verdictTone }}
        summary={allocationVM.summary}
        macro={{
          ffr: formatPct(props.snapshot.fedFunds.mid, 3),
          dot2027: formatPct(props.snapshot.dotPlot.y2027, 3),
          yields1020: `${formatPct(props.snapshot.treasuryYields.y2, 1)} / ${formatPct(props.snapshot.treasuryYields.y10, 1)} / ${formatPct(props.snapshot.treasuryYields.y20, 1)}`,
          pceGdp: `${formatPct(props.snapshot.macro.pce2026, 1)} / ${formatPct(props.snapshot.macro.gdp2026, 1)}`,
          sp500: formatIndexValue(props.snapshot.marketIndices.sp500, props.locale),
          vix: props.snapshot.marketIndices.vix.toFixed(1),
          vixCaution: props.snapshot.marketIndices.vix >= 20,
        }}
        brief={briefCopy}
        briefMeta={briefMeta}
      />

      <AllocationTable
        dict={dict}
        rows={allocationRows}
        budget={state.investBudgetUsd}
        presets={BUDGET_PRESETS.map((value, index) => ({
          value,
          label: [dict.controls.presets.k1, dict.controls.presets.k10, dict.controls.presets.k50, dict.controls.presets.k100][index] ?? String(value),
        }))}
        onBudgetChange={(value) => dispatch({ type: 'SET_BUDGET', value })}
        cashAltNote={cashAltNote}
        basisTitle={dict.allocation.basisTitle}
        basisLines={basisLines}
        ladderTitle={dict.allocation.ladderTitle}
        ladderCaption={dict.allocation.ladderCaption}
        ladderRows={ladderRows}
        ladderNote={dict.allocation.ladderNote}
      />

      <BondComparePanel
        dict={dict}
        bondKey={state.selectedBond}
        destKey={state.switchDest}
        lossPct={state.currentLossPct}
        customSellPct={state.customSellPct}
        recommendedPct={bondVM.recommendedPct}
        ytmFormatted={formatPct(bondVM.ytmPct)}
        durationFormatted={bondVM.duration.toFixed(1)}
        taxScope={state.taxScope}
        taxNote={taxNote}
        compareAll={state.compareAll}
        compareRows={bondCompareFormatted}
        lossPresets={LOSS_PRESETS.map((value) => ({ value, label: `-${value}%` }))}
        scenarios={bondRows}
        onSelectBond={(bond) => dispatch({ type: 'SET_BOND', bond: bond as AppState['selectedBond'] })}
        onLossChange={(value) => dispatch({ type: 'SET_LOSS', value })}
        onSellChange={(value) => dispatch({ type: 'SET_SELL', value })}
        onApplyRecommended={() => dispatch({ type: 'APPLY_RECOMMENDED', recommendedPct: bondVM.recommendedPct })}
        onSelectDest={(dest) => dispatch({ type: 'SET_DEST', dest })}
        onTaxScopeChange={(scope) => dispatch({ type: 'SET_TAX_SCOPE', scope })}
        onToggleCompareAll={() => dispatch({ type: 'TOGGLE_COMPARE_ALL' })}
      />

      <MacroCharts dict={dict} dotChart={dotChart} compareChart={compareChart} theme={state.theme} />

      <SeoFaqSection dict={dict} locale={props.locale} faqParams={faqParams} />

      <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
        {toast ? <div className="toast">{toast}</div> : null}
      </div>
      </main>

      <footer>
        <p className="footer-note">
          {dict.footer.sources}
          <br />
          {dict.footer.disclaimer}
          <br />
          <a href={getLocalizedPath('/privacy', props.locale)}>{dict.footer.privacy}</a>
          {' · '}
          <a href={getLocalizedPath('/terms', props.locale)}>{dict.footer.terms}</a>
        </p>
      </footer>
    </div>
  );
}
