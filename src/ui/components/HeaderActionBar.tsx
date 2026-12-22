export interface HeaderActionBarProps {
  freshnessLabel: string;
  shareLabel: string;
  copyPlanLabel: string;
  onShare: () => void;
  onCopyPlan: () => void;
}

export function HeaderActionBar({
  freshnessLabel,
  shareLabel,
  copyPlanLabel,
  onShare,
  onCopyPlan,
}: HeaderActionBarProps) {
  return (
    <div className="dw-action-bar">
      <span className="chip num">{freshnessLabel}</span>
      <div className="dw-action-buttons">
        <button type="button" className="btn" onClick={onShare}>
          {shareLabel}
        </button>
        <button type="button" className="btn primary" onClick={onCopyPlan}>
          {copyPlanLabel}
        </button>
      </div>
    </div>
  );
}
