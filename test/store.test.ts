import { describe, expect, it } from 'vitest';
import { createInitialState, transitionState } from '../src/ui/store/useDotWayStore';
import latest from '../src/config/macroSnapshots/latest.json';

const SNAPSHOT_MID = latest.fedFunds.mid;

describe('TC-07 mode toggle state machine', () => {
  it('Custom Sliders expands dock; Fed Dot Plot closes it and resets manual bond sliders', () => {
    let state = createInitialState('en', SNAPSHOT_MID);
    state = transitionState(state, { type: 'SET_MODE', mode: 'custom' });
    expect(state.rateMode).toBe('custom');
    expect(state.dockExpanded).toBe(true);

    state = transitionState(state, { type: 'SET_BOND_SLIDER', field: 'bondYieldDelta2YBp', value: 100 });
    expect(state.bondSliderManual).toBe(true);
    expect(state.bondYieldDelta2YBp).toBe(100);

    state = transitionState(state, { type: 'SET_MODE', mode: 'dotplot' });
    expect(state.rateMode).toBe('dotplot');
    expect(state.dockExpanded).toBe(false);
    expect(state.bondSliderManual).toBe(false);
    expect(state.bondYieldDelta2YBp).toBe(-35);
    expect(state.bondShockBp).toBe(50);
  });

  it('top rates auto-sync bond sliders until manual override', () => {
    let state = createInitialState('en', SNAPSHOT_MID);
    state = transitionState(state, { type: 'SET_MODE', mode: 'custom' });
    const synced = state.bondYieldDelta2YBp;
    state = transitionState(state, { type: 'SET_RATE', field: 'custom2028', value: 5.125 });
    expect(state.bondYieldDelta2YBp).not.toBe(synced);

    state = transitionState(state, { type: 'SET_BOND_SLIDER', field: 'bondShockBp', value: 125 });
    const manualShock = state.bondShockBp;
    state = transitionState(state, { type: 'SET_RATE', field: 'custom2027', value: 5.625 });
    expect(state.bondShockBp).toBe(manualShock);
  });

  it('apply recommended sets custom sell pct via store', () => {
    let state = createInitialState('en', SNAPSHOT_MID);
    state = transitionState(state, { type: 'APPLY_RECOMMENDED', recommendedPct: 40 });
    expect(state.customSellPct).toBe(40);
  });

  it('initializes custom sliders from the live snapshot dot path, not stale constants', () => {
    const official = { y2027: latest.dotPlot.y2027, y2028: latest.dotPlot.y2028 };
    let state = createInitialState('en', SNAPSHOT_MID, {}, official);
    expect(state.custom2027).toBe(official.y2027);
    expect(state.custom2028).toBe(official.y2028);
    expect(state.official2027).toBe(official.y2027);
    state = transitionState(state, { type: 'SET_MODE', mode: 'custom' });
    expect(state.rateMode).toBe('custom');
    expect(state.custom2027).toBe(latest.dotPlot.y2027);
    expect(state.custom2028).toBe(latest.dotPlot.y2028);
  });
});

describe('Track B1/B2 state: tax scope and compare-all', () => {
  it('tax scope defaults to taxable and switches between scopes', () => {
    let state = createInitialState('en', SNAPSHOT_MID);
    expect(state.taxScope).toBe('taxable');
    state = transitionState(state, { type: 'SET_TAX_SCOPE', scope: 'deferred' });
    expect(state.taxScope).toBe('deferred');
    state = transitionState(state, { type: 'SET_TAX_SCOPE', scope: 'taxable' });
    expect(state.taxScope).toBe('taxable');
  });

  it('compare-all toggles on and off without disturbing scenario fields', () => {
    let state = createInitialState('en', SNAPSHOT_MID);
    expect(state.compareAll).toBe(false);
    state = transitionState(state, { type: 'SET_BOND', bond: 'IEF' });
    state = transitionState(state, { type: 'TOGGLE_COMPARE_ALL' });
    expect(state.compareAll).toBe(true);
    expect(state.selectedBond).toBe('IEF');
    state = transitionState(state, { type: 'TOGGLE_COMPARE_ALL' });
    expect(state.compareAll).toBe(false);
  });

  it('HYDRATE adopts taxScope/compareAll/bondSliderManual from parsed scenario', () => {
    let state = createInitialState('en', SNAPSHOT_MID);
    state = transitionState(state, {
      type: 'HYDRATE',
      partial: { taxScope: 'deferred', compareAll: true, bondSliderManual: true, bondYieldDelta2YBp: 100 },
    });
    expect(state.taxScope).toBe('deferred');
    expect(state.compareAll).toBe(true);
    // Manual sliders are not re-synced after a manual restore.
    expect(state.bondYieldDelta2YBp).toBe(100);
  });
});
