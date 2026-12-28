import { useState } from 'react';
import type { TranslationDictionary } from '../../i18n/types';

export interface MacroStripValues {
  ffr: string;
  dot2027: string;
  yields1020: string;
  pceGdp: string;
  sp500: string;
  vix: string;
  vixCaution: boolean;
}

interface Props {
  dict: TranslationDictionary;
  verdict: { badge: string; title: string; body: string; tone: 'favorable' | 'caution' | 'neutral' };
  summary: { cash: number; equities: number; hedgesBonds: number };
  macro: MacroStripValues;
  brief: { headline: string; marketMove: string; verdictImpact: string; watchToday: string };
  briefMeta: string;
}

export function HeroVerdict({ dict, verdict, summary, macro, brief, briefMeta }: Props) {
  const [expanded, setExpanded] = useState(false);
  const badgeClass = verdict.tone === 'favorable' ? 'verdict-badge favorable' : 'verdict-badge caution';
  const hedgeColor = 'var(--seg-hedge)';
  return (
    <>
      <section className="hero-band" aria-label={dict.hero.verdictRegionLabel}>
        <div className="ticker">
          <button
            type="button"
            className="ticker-trigger"
            aria-expanded={expanded}
            aria-controls="market-brief-detail"
            onClick={() => setExpanded(!expanded)}
          >
            <span className="ticker-line">
              <span className="chip">{dict.hero.tickerLabel}</span>
              <strong>{brief.headline.replace(/·/g, ' · ')}</strong>
              <span className="neu">{expanded ? dict.hero.collapse : dict.hero.expand} <svg className="glyph-icon" style={{ transform: expanded ? 'rotate(180deg)' : undefined }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></span>
            </span>
          </button>
          {expanded ? (
            <div id="market-brief-detail" className="ticker-detail">
              <div>{brief.marketMove}</div>
              <div>{brief.verdictImpact}</div>
              <div>{brief.watchToday}</div>
              <div>{briefMeta}</div>
            </div>
          ) : null}
        </div>

        <div className="hero-grid">
          <div>
            <h1 className="hero-title">{dict.hero.title}</h1>
            <span className={badgeClass}>{verdict.badge}</span>
            <h2 className="verdict-headline">{verdict.title}</h2>
            <p className="verdict-body">{verdict.body}</p>
            <p className="verdict-caveat">{dict.hero.forecastCaveat}</p>
            <p className="hero-subtitle">{dict.hero.subtitle}</p>
          </div>

          <aside className="hero-ledger" aria-label={`${dict.summary.cash} ${summary.cash}%, ${dict.summary.equities} ${summary.equities}%, ${dict.summary.hedgesBonds} ${summary.hedgesBonds}%`}>
            <div
              className="summary-bar"
              role="img"
              aria-label={`${dict.summary.cash} ${summary.cash}%, ${dict.summary.equities} ${summary.equities}%, ${dict.summary.hedgesBonds} ${summary.hedgesBonds}%`}
            >
              <div className="seg-cash num" style={{ width: `${summary.cash}%` }}>{summary.cash}%</div>
              <div className="seg-eq num" style={{ width: `${summary.equities}%` }}>{summary.equities}%</div>
              <div className="seg-hedge num" style={{ width: `${summary.hedgesBonds}%`, background: hedgeColor }}>{summary.hedgesBonds}%</div>
            </div>
            <div className="ledger-breakdown">
              <div className="ledger-stat">
                <div className="lbl">{dict.summary.cash}</div>
                <div className="val num">{summary.cash}%</div>
              </div>
              <div className="ledger-stat" style={{ borderTopColor: 'var(--brand)' }}>
                <div className="lbl">{dict.summary.equities}</div>
                <div className="val num">{summary.equities}%</div>
              </div>
              <div className="ledger-stat" style={{ borderTopColor: hedgeColor }}>
                <div className="lbl">{dict.summary.hedgesBonds}</div>
                <div className="val num">{summary.hedgesBonds}%</div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="macro-band" aria-label={dict.macroStrip.regionLabel}>
        <div className="macro-strip">
          <div className="macro-cell"><div className="label">{dict.macroStrip.ffr}</div><div className="stat-value num">{macro.ffr}</div></div>
          <div className="macro-cell"><div className="label">{dict.macroStrip.dot2027}</div><div className="stat-value num">{macro.dot2027}</div></div>
          <div className="macro-cell"><div className="label">{dict.macroStrip.yields}</div><div className="stat-value num">{macro.yields1020}</div></div>
          <div className="macro-cell"><div className="label">{dict.macroStrip.pceGdp}</div><div className="stat-value num">{macro.pceGdp}</div></div>
          <div className="macro-cell"><div className="label">{dict.macroStrip.sp500}</div><div className="stat-value num">{macro.sp500}</div></div>
          <div className="macro-cell">
            <div className="label">{dict.macroStrip.vix}</div>
            <div className={macro.vixCaution ? 'stat-value num vix-caution' : 'stat-value num'}>
              {macro.vix}{' '}
              {macro.vixCaution ? (
                <>
                  <svg className="glyph-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 19V5m-5 5 5-5 5 5" /></svg>
                  <span className="sr-only">{dict.macroStrip.vixCaution}</span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
