import React from "react";

interface ProgressBarProps {
  /** The current value of the progress bar. */
  value: number;
  /** The maximum value, representing 100% progress. Defaults to 100. */
  max?: number;
  /** Optional CSS classes for the outer container. */
  className?: string;
  /** Optional CSS classes for the progress indicator element. */
  indicatorClassName?: string;
  /** Optional CSS classes for the background track element. */
  trackClassName?: string;
  /** Whether to show the percentage text. Defaults to true. */
  showPercentage?: boolean;
}

/**
 * A simple progress bar component displaying a value relative to a maximum.
 * Includes optional percentage text display.
 *
 * @param {ProgressBarProps} props - The props for the component.
 * @returns {React.ReactElement} The rendered progress bar component.
 */
const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  className = "",
  // Using specific colors from design, consider theme variables if applicable elsewhere
  trackClassName = "bg-[#00BBF9]/20",
  indicatorClassName = "bg-[#00BBF9]",
  showPercentage = true,
}) => {
  const percentage =
    max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className={`w-20 h-2 rounded-full overflow-hidden ${trackClassName}`}
      >
        <div
          className={`h-full rounded-full ${indicatorClassName}`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label="Progress"
        />
      </div>
      {showPercentage && (
        <span className="text-xs text-muted-foreground">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
};

export default ProgressBar;
