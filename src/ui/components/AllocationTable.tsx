import { useState } from 'react';
import type { TranslationDictionary } from '../../i18n/types';

export interface AllocationRow {
  name: string;
  tickers: string;
  weight: number;
  amountFormatted: string;
  vsFormatted: string;
  vsClass: 'pos' | 'neg' | 'neu';
  changed: boolean;
  dotColor: string;
}

interface Props {
  dict: TranslationDictionary;
  rows: AllocationRow[];
  budget: number;
  presets: Array<{ value: number; label: string }>;
  onBudgetChange: (value: number) => void;
}

export function AllocationTable({ dict, rows, budget, presets, onBudgetChange }: Props) {
  // Keep the raw text while typing so clearing the field stays empty instead of
  // snapping to "0"; the allocation math receives 0 as the fallback meanwhile.
  const [budgetDraft, setBudgetDraft] = useState<string | null>(null);
  const commitBudgetDraft = () => {
    if (budgetDraft === null) return;
    if (budgetDraft === '') onBudgetChange(0);
    setBudgetDraft(null);
  };
  return (
    <section className="card" aria-label={dict.allocation.title}>
      <h2>{dict.allocation.title}</h2>
      <p className="section-sub">{dict.allocation.subtitle}</p>
      <div className="controls-row">
        <label htmlFor="dw-budget">{dict.controls.budgetLabel}</label>
        <input
          id="dw-budget"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={budgetDraft ?? budget.toLocaleString('en-US')}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, '');
            setBudgetDraft(digits);
            onBudgetChange(digits ? Number(digits) : 0);
          }}
          onBlur={commitBudgetDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
          style={{ width: 150, textAlign: 'right' }}
        />
        <span className="seg-group" role="group" aria-label={dict.controls.budgetLabel}>
          {presets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className={budget === preset.value ? 'seg-btn active num' : 'seg-btn num'}
              aria-pressed={budget === preset.value}
              onClick={() => onBudgetChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </span>
      </div>
      <div className="table-scroll">
        <table className="alloc">
          <thead>
            <tr>
              <th scope="col">{dict.allocation.colCategory}</th>
              <th scope="col">{dict.allocation.colTickers}</th>
              <th scope="col">{dict.allocation.colWeight}</th>
              <th scope="col">{dict.allocation.colAmount}</th>
              <th scope="col">{dict.allocation.colVs6040}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <td className="cat-name">
                  <span className="cat-dot" style={{ backgroundColor: row.dotColor }} aria-hidden="true" />
                  {row.name}
                  <span className="cat-tickers">{row.tickers}</span>
                </td>
                <td className="tickers">{row.tickers}</td>
                <td className={row.changed ? 'num cell-changed' : 'num'}>{row.weight}%</td>
                <td className={row.changed ? 'num cell-changed' : 'num'}>{row.amountFormatted}</td>
                <td className={`${row.vsClass} num`}>{row.vsFormatted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
