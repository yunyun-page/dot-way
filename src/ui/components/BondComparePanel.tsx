import { useState, type CSSProperties } from 'react';
import type { TranslationDictionary } from '../../i18n/types';

export interface BondScenarioRow {
  kind: 'recommended' | 'custom' | 'full';
  label: string;
  sellPct: number;
  keepFormatted: string;
  switchFormatted: string;
  projectedFormatted: string;
  netFormatted: string;
  netClass: 'pos' | 'neg' | 'neu';
  lockedFormatted: string;
  stressFormatted: string;
  stressClass: 'pos' | 'neg' | 'neu';
  recommended: boolean;
}

export interface BondCompareRow {
  bondKey: string;
  ytmFormatted: string;
  durationFormatted: string;
  recSellFormatted: string;
  net2YFormatted: string;
  net2YClass: 'pos' | 'neg' | 'neu';
  stressFormatted: string;
  stressClass: 'pos' | 'neg' | 'neu';
}

interface Props {
  dict: TranslationDictionary;
  bondKey: string;
  destKey: 'stock' | 'sgov';
  lossPct: number;
  customSellPct: number;
  recommendedPct: number;
  ytmFormatted: string;
  durationFormatted: string;
  taxScope: 'taxable' | 'deferred';
  taxNote: string;
  compareAll: boolean;
  compareRows: BondCompareRow[];
  lossPresets: Array<{ value: number; label: string }>;
  scenarios: BondScenarioRow[];
  onSelectBond: (bond: string) => void;
  onLossChange: (value: number) => void;
  onSellChange: (value: number) => void;
  onApplyRecommended: () => void;
  onSelectDest: (dest: 'stock' | 'sgov') => void;
  onTaxScopeChange: (scope: 'taxable' | 'deferred') => void;
  onToggleCompareAll: () => void;
}

export function BondComparePanel(props: Props) {
  const { dict } = props;
  // Keep the raw text while typing so clearing the field stays empty instead of
  // snapping to "0"; calculations receive 0 as the fallback meanwhile.
  const [lossDraft, setLossDraft] = useState<string | null>(null);
  const commitLossDraft = () => {
    if (lossDraft === null) return;
    if (lossDraft === '') props.onLossChange(0);
    setLossDraft(null);
  };
  const recommendedApplied = props.customSellPct === props.recommendedPct;
  return (
    <section className="card" aria-label={dict.bond.title}>
      <h2>{dict.bond.title}</h2>
      <p className="section-sub">{dict.bond.subtitle}</p>
      <p className="bond-etf-note">{dict.bond.etfNote}</p>

      <div className="controls-row">
        <span className="seg-group" role="group" aria-label={dict.bond.selectBond}>
          {['TLT', 'IEF', 'AGG'].map((ticker) => (
            <button
              key={ticker}
              type="button"
              className={props.bondKey === ticker ? 'seg-btn active' : 'seg-btn'}
              aria-pressed={props.bondKey === ticker}
              onClick={() => props.onSelectBond(ticker)}
            >
              {ticker}
            </button>
          ))}
        </span>
        <span className="readonly-badge num">
          {dict.bond.bondYtm} <b>{props.ytmFormatted}</b>
        </span>
        <span className="readonly-badge num">
          {dict.bond.bondDuration} <b>{props.durationFormatted}</b>
        </span>
      </div>

      <div className="controls-row">
        <label htmlFor="dw-loss">{dict.bond.lossLabel}</label>
        <span className="seg-group" role="group" aria-label={dict.bond.lossLabel}>
          {props.lossPresets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className={props.lossPct === preset.value ? 'seg-btn active num' : 'seg-btn num'}
              aria-pressed={props.lossPct === preset.value}
              onClick={() => props.onLossChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </span>
        <span className="field-unit has-suffix">
          <input
            id="dw-loss"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={lossDraft ?? props.lossPct}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^0-9]/g, '');
              setLossDraft(digits);
              props.onLossChange(digits ? Number(digits) : 0);
            }}
            onBlur={commitLossDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            style={{ width: 86 }}
          />
          <span className="unit-suffix num" aria-hidden="true">%</span>
        </span>
      </div>

      <div className="slider-row" style={{ maxWidth: 640 }}>
        <label htmlFor="dw-sell">{dict.bond.sellLabel}</label>
        <input
          id="dw-sell"
          type="range"
          min={0}
          max={100}
          step={5}
          value={props.customSellPct}
          aria-valuetext={`${props.customSellPct}%`}
          style={{ '--p': `${props.customSellPct}%` } as CSSProperties}
          onChange={(e) => props.onSellChange(Number(e.target.value))}
        />
        <output className="num" htmlFor="dw-sell">{props.customSellPct}%</output>
      </div>

      <div className="controls-row" style={{ marginBottom: 0 }}>
        <button type="button" className="btn soft" onClick={props.onApplyRecommended} disabled={recommendedApplied}>
          {recommendedApplied ? dict.bond.applyRecommendedDone : dict.bond.applyRecommended}
        </button>
        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--muted)' }}>{dict.bond.switchTo}</span>
        <span className="mode-toggle" role="group" aria-label={dict.bond.switchTo}>
          <button
            type="button"
            className={props.destKey === 'stock' ? 'active' : undefined}
            aria-pressed={props.destKey === 'stock'}
            onClick={() => props.onSelectDest('stock')}
          >
            {dict.bond.destStock}
          </button>
          <button
            type="button"
            className={props.destKey === 'sgov' ? 'active' : undefined}
            aria-pressed={props.destKey === 'sgov'}
            onClick={() => props.onSelectDest('sgov')}
          >
            {dict.bond.destSgov}
          </button>
        </span>
      </div>

      <div className="controls-row bond-tax-row">
        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--muted)' }}>{dict.bond.taxScopeLabel}</span>
        <span className="mode-toggle" role="group" aria-label={dict.bond.taxScopeLabel}>
          <button
            type="button"
            className={props.taxScope === 'taxable' ? 'active' : undefined}
            aria-pressed={props.taxScope === 'taxable'}
            onClick={() => props.onTaxScopeChange('taxable')}
          >
            {dict.bond.taxScopeTaxable}
          </button>
          <button
            type="button"
            className={props.taxScope === 'deferred' ? 'active' : undefined}
            aria-pressed={props.taxScope === 'deferred'}
            onClick={() => props.onTaxScopeChange('deferred')}
          >
            {dict.bond.taxScopeDeferred}
          </button>
        </span>
      </div>
      <p className="bond-tax-note">{props.taxNote}</p>

      <div className="controls-row bond-compare-row">
        <button
          type="button"
          className={props.compareAll ? 'btn soft active' : 'btn soft'}
          aria-pressed={props.compareAll}
          onClick={props.onToggleCompareAll}
        >
          {dict.bond.compareToggle}
        </button>
      </div>

      <div className="bond-cards">
        {props.scenarios.map((row) => (
          <article key={row.kind} className={row.recommended ? 'bond-card recommended' : 'bond-card'}>
            <h3>
              <span>
                {row.recommended && row.sellPct === 0 ? dict.bond.holdZero : row.label}
                {row.recommended ? <span className="bond-rec-badge">{dict.bond.recommendedBadge}</span> : null}
              </span>
              {row.recommended && row.sellPct === 0 ? null : <span className="sell-pct num">{row.sellPct}%</span>}
            </h3>
            <div className="bond-net">
              <span className="bond-net-label">{dict.bond.netVsPrincipal}</span>
              <b className={`bond-net-value num ${row.netClass}`}>{row.netFormatted}</b>
            </div>
            <div className="kv"><span>{dict.bond.keepBond}</span><b className="num">{row.keepFormatted}</b></div>
            <div className="kv"><span>{dict.bond.switchAmount}</span><b className="num">{row.switchFormatted}</b></div>
            <div className="kv"><span>{dict.bond.projected2y}</span><b className="num">{row.projectedFormatted}</b></div>
            <div className="kv"><span>{dict.bond.lockedLossToday}</span><b className="num">{row.lockedFormatted}</b></div>
            <div className="kv"><span>{dict.bond.stressDrawdown}</span><b className={`num ${row.stressClass}`}>{row.stressFormatted}</b></div>
          </article>
        ))}
      </div>

      {props.compareAll && props.compareRows.length > 0 ? (
        <div className="compare-table-wrap">
          <h3 className="compare-table-title">{dict.bond.compareTitle}</h3>
          <div className="table-scroll">
            <table className="chart-data-table">
              <caption className="sr-only">{dict.bond.compareCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{dict.bond.colTicker}</th>
                  <th scope="col">{dict.bond.colYtm}</th>
                  <th scope="col">{dict.bond.colDuration}</th>
                  <th scope="col">{dict.bond.colRecSell}</th>
                  <th scope="col">{dict.bond.colNet2Y}</th>
                  <th scope="col">{dict.bond.colStress}</th>
                </tr>
              </thead>
              <tbody>
                {props.compareRows.map((row) => (
                  <tr key={row.bondKey}>
                    <th scope="row" className="num">{row.bondKey}</th>
                    <td className="num">{row.ytmFormatted}</td>
                    <td className="num">{row.durationFormatted}</td>
                    <td className="num">{row.recSellFormatted}</td>
                    <td className={`num ${row.net2YClass}`}>{row.net2YFormatted}</td>
                    <td className={`num ${row.stressClass}`}>{row.stressFormatted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
