import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { AppState } from '../store/useDotWayStore';
import type { TranslationDictionary } from '../../i18n/types';

export interface SliderRange {
  min: number;
  max: number;
  step: number;
}

export interface DockRanges {
  r2027: SliderRange;
  r2028: SliderRange;
  bondYieldDelta2YBp: SliderRange;
  bondShockBp: SliderRange;
}

interface Props {
  dict: TranslationDictionary;
  state: AppState;
  ranges: DockRanges;
  summaryLine: string;
  onSetMode: (mode: 'dotplot' | 'custom') => void;
  onRateChange: (field: 'custom2027' | 'custom2028', value: number) => void;
  onBondSliderChange: (field: 'bondYieldDelta2YBp' | 'bondShockBp', value: number) => void;
  onToggleDock: () => void;
  onReset: () => void;
  /** Local-scenario save/restore (browser only; omitted during SSR). */
  onSaveScenario?: () => void;
  onRestoreScenario?: () => void;
  hasSavedScenario?: boolean;
}

function sliderFill(value: number, min: number, max: number): CSSProperties {
  return { '--p': `${((value - min) / (max - min)) * 100}%` } as CSSProperties;
}

function SliderRows(props: Props) {
  const { dict, state, ranges } = props;
  return (
    <div>
      <div className="slider-row">
        <label htmlFor="dw-r2027">{dict.dock.r2027}</label>
        <input
          id="dw-r2027"
          type="range"
          min={ranges.r2027.min}
          max={ranges.r2027.max}
          step={ranges.r2027.step}
          value={state.custom2027}
          aria-valuetext={`${state.custom2027.toFixed(3)}%`}
          style={sliderFill(state.custom2027, ranges.r2027.min, ranges.r2027.max)}
          onChange={(e) => props.onRateChange('custom2027', Number(e.target.value))}
        />
        <output className="num" htmlFor="dw-r2027">{state.custom2027.toFixed(3)}%</output>
      </div>
      <div className="slider-row">
        <label htmlFor="dw-r2028">{dict.dock.r2028}</label>
        <input
          id="dw-r2028"
          type="range"
          min={ranges.r2028.min}
          max={ranges.r2028.max}
          step={ranges.r2028.step}
          value={state.custom2028}
          aria-valuetext={`${state.custom2028.toFixed(3)}%`}
          style={sliderFill(state.custom2028, ranges.r2028.min, ranges.r2028.max)}
          onChange={(e) => props.onRateChange('custom2028', Number(e.target.value))}
        />
        <output className="num" htmlFor="dw-r2028">{state.custom2028.toFixed(3)}%</output>
      </div>
      <div className="slider-row">
        <label htmlFor="dw-dy">{dict.dock.bondDelta}</label>
        <input
          id="dw-dy"
          type="range"
          min={ranges.bondYieldDelta2YBp.min}
          max={ranges.bondYieldDelta2YBp.max}
          step={ranges.bondYieldDelta2YBp.step}
          value={state.bondYieldDelta2YBp}
          aria-valuetext={`${state.bondYieldDelta2YBp}bp`}
          style={sliderFill(state.bondYieldDelta2YBp, ranges.bondYieldDelta2YBp.min, ranges.bondYieldDelta2YBp.max)}
          onChange={(e) => props.onBondSliderChange('bondYieldDelta2YBp', Number(e.target.value))}
        />
        <output className="num" htmlFor="dw-dy">{state.bondYieldDelta2YBp}bp</output>
      </div>
      <div className="slider-row">
        <label htmlFor="dw-shock">{dict.dock.bondShock}</label>
        <input
          id="dw-shock"
          type="range"
          min={ranges.bondShockBp.min}
          max={ranges.bondShockBp.max}
          step={ranges.bondShockBp.step}
          value={state.bondShockBp}
          aria-valuetext={`${state.bondShockBp}bp`}
          style={sliderFill(state.bondShockBp, ranges.bondShockBp.min, ranges.bondShockBp.max)}
          onChange={(e) => props.onBondSliderChange('bondShockBp', Number(e.target.value))}
        />
        <output className="num" htmlFor="dw-shock">+{state.bondShockBp}bp</output>
      </div>
      <p className="neu" style={{ fontSize: 12 }}>{dict.dock.manualNote}</p>
      <div className="dock-footer-row">
        <button type="button" className="btn" onClick={props.onReset}>{dict.dock.resetOfficial}</button>
        {props.onSaveScenario && props.onRestoreScenario ? (
          <>
            <button type="button" className="btn soft" onClick={props.onSaveScenario}>{dict.dock.saveScenario}</button>
            <button
              type="button"
              className="btn soft"
              onClick={props.onRestoreScenario}
              disabled={!props.hasSavedScenario}
            >
              {dict.dock.restoreScenario}
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

export interface IsolatableElement<T = never> {
  hasAttribute(name: string): boolean;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  contains(other: T | null): boolean;
}

export interface IsolatableContainer<T extends IsolatableElement<T>> {
  readonly children: ArrayLike<T>;
}

export function isolateBodySiblings<T extends IsolatableElement<T>>(
  container: IsolatableContainer<T>,
  excludedNodes: ReadonlyArray<T | null | undefined>,
): () => void {
  const excluded = excludedNodes.filter((node): node is T => node != null);
  const records: Array<{
    element: T;
    prevInert: string | null;
    prevAriaHidden: string | null;
  }> = [];

  for (let i = 0; i < container.children.length; i += 1) {
    const child = container.children[i];
    if (!child) continue;
    if (excluded.some((node) => node === child || child.contains(node))) continue;

    const prevInert = child.hasAttribute('inert') ? (child.getAttribute('inert') ?? '') : null;
    const prevAriaHidden = child.getAttribute('aria-hidden');

    child.setAttribute('inert', '');
    child.setAttribute('aria-hidden', 'true');
    records.push({ element: child, prevInert, prevAriaHidden });
  }

  return () => {
    for (const { element, prevInert, prevAriaHidden } of records) {
      if (prevInert === null) element.removeAttribute('inert');
      else element.setAttribute('inert', prevInert);

      if (prevAriaHidden === null) element.removeAttribute('aria-hidden');
      else element.setAttribute('aria-hidden', prevAriaHidden);
    }
  };
}

export function FloatingRateDock(props: Props) {
  const { dict, state } = props;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const desktopToggleRef = useRef<HTMLButtonElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef(false);
  const mobileDockRef = useRef<HTMLDivElement | null>(null);
  // The mobile bottom sheet is the only modal layout (backdrop + focus trap);
  // the desktop panel is inline, so aria-modal must follow that split.
  const [isMobileLayout, setIsMobileLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const sync = () => setIsMobileLayout(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Isolate background content while the mobile bottom sheet is open so screen
  // readers and keyboard navigation stay confined to the portaled modal dialog.
  useEffect(() => {
    if (!state.dockExpanded || !isMobileLayout) return;
    if (typeof document === 'undefined' || !document.body) return;
    return isolateBodySiblings(document.body, [panelRef.current, backdropRef.current]);
  }, [state.dockExpanded, isMobileLayout]);

  // Restore focus after closing (and after inert cleanup above has run).
  useEffect(() => {
    if (state.dockExpanded || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    const trigger = isMobileLayout ? mobileToggleRef.current : desktopToggleRef.current;
    trigger?.focus();
  }, [state.dockExpanded, isMobileLayout]);

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    const dockEl = mobileDockRef.current;
    if (!isMobileLayout || !dockEl) {
      rootStyle.removeProperty('--mobile-dock-h');
      return;
    }

    const syncHeight = () => {
      const height = dockEl.getBoundingClientRect().height;
      if (height > 0) {
        rootStyle.setProperty('--mobile-dock-h', `${height.toFixed(1)}px`);
      } else {
        rootStyle.removeProperty('--mobile-dock-h');
      }
    };

    syncHeight();

    if (typeof ResizeObserver === 'undefined') {
      return () => rootStyle.removeProperty('--mobile-dock-h');
    }

    const observer = new ResizeObserver(syncHeight);
    observer.observe(dockEl);
    return () => {
      observer.disconnect();
      rootStyle.removeProperty('--mobile-dock-h');
    };
  }, [isMobileLayout]);

  // Closing returns focus to the Details trigger that opened the panel, so
  // keyboard users are not dropped on <body>. Escape works from anywhere
  // (not only while focus is inside the panel), handled below.
  const handleClose = useCallback(() => {
    restoreFocusRef.current = true;
    props.onToggleDock();
  }, [props.onToggleDock]);

  const handleReset = useCallback(() => {
    restoreFocusRef.current = true;
    props.onReset();
  }, [props.onReset]);

  useEffect(() => {
    if (!state.dockExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.dockExpanded, handleClose]);
  const toggle = (
    <span className="mode-toggle" role="group" aria-label={dict.dock.rateModeLabel}>
      <button
        type="button"
        className={state.rateMode === 'dotplot' ? 'active' : undefined}
        aria-pressed={state.rateMode === 'dotplot'}
        onClick={() => props.onSetMode('dotplot')}
      >
        {dict.dock.dotPlot}
      </button>
      <button
        type="button"
        className={state.rateMode === 'custom' ? 'active' : undefined}
        aria-pressed={state.rateMode === 'custom'}
        onClick={() => props.onSetMode('custom')}
      >
        {dict.dock.customSliders}
      </button>
    </span>
  );

  const dockDialog = state.dockExpanded ? (
    <>
      <div ref={backdropRef} className="bottom-sheet-backdrop" onClick={handleClose} aria-hidden="true" />
      <div
        ref={panelRef}
        id="dw-rate-panel"
        className="dock-panel bottom-sheet"
        role="dialog"
        aria-modal={isMobileLayout ? true : undefined}
        aria-label={dict.dock.customSliders}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            handleClose();
            return;
          }
          // Focus trap only in the mobile bottom-sheet layout, where the
          // backdrop blocks pointer access to the page behind the dialog.
          if (e.key !== 'Tab' || !isMobileLayout) return;
          const focusables = [...(panelRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ) ?? [])].filter((el) => el.offsetParent !== null);
          if (focusables.length === 0) return;
          const first = focusables[0]!;
          const last = focusables[focusables.length - 1]!;
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>{dict.dock.customSliders}</strong>
          <button type="button" className="btn" autoFocus onClick={handleClose}>{dict.dock.close}</button>
        </div>
        <SliderRows {...props} onReset={handleReset} />
      </div>
    </>
  ) : null;

  return (
    <>
      <div className="dock-desktop">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {toggle}
          <span className="num dock-summary-line" style={{ fontWeight: 700, fontSize: 13 }}>{props.summaryLine}</span>
          <span style={{ flex: 1 }} />
          <button type="button" ref={desktopToggleRef} className="btn" onClick={props.onToggleDock} aria-expanded={state.dockExpanded} aria-controls="dw-rate-panel">
            {dict.dock.details} <svg className="glyph-icon" style={{ transform: state.dockExpanded ? 'rotate(180deg)' : undefined }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
        </div>
      </div>

      <div ref={mobileDockRef} className="mobile-dock-bar">
        <span className="num mobile-dock-summary">{props.summaryLine}</span>
        {toggle}
        <button type="button" ref={mobileToggleRef} className="btn" onClick={props.onToggleDock} aria-expanded={state.dockExpanded} aria-controls="dw-rate-panel">
          {dict.dock.details} <svg className="glyph-icon" style={{ transform: state.dockExpanded ? 'rotate(180deg)' : undefined }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>

      {dockDialog && isMobileLayout && typeof document !== 'undefined'
        ? createPortal(dockDialog, document.body)
        : dockDialog}
    </>
  );
}
