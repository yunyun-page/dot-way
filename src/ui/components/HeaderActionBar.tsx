export interface HeaderActionBarProps {
  regionLabel: string;
  freshnessLabel: string;
  shareLabel: string;
  copyPlanLabel: string;
  onShare: () => void;
  onCopyPlan: () => void;
}

export function HeaderActionBar({
  regionLabel,
  freshnessLabel,
  shareLabel,
  copyPlanLabel,
  onShare,
  onCopyPlan,
}: HeaderActionBarProps) {
  return (
    <section className="dw-action-bar" aria-label={regionLabel}>
      <span className="chip num">{freshnessLabel}</span>
      <div className="dw-action-buttons">
        <button type="button" className="btn" onClick={onShare}>
          {shareLabel}
        </button>
        <button type="button" className="btn primary" onClick={onCopyPlan}>
          {copyPlanLabel}
        </button>
      </div>
    </section>
  );
}
