import { TrendingDown, TrendingUp } from "lucide-react";
import React from "react";

/**
 * Props for the StatsCard component.
 */
interface StatsCardProps {
  /** The title text displayed below the icon. */
  title: string;
  /** The main statistic value to display. */
  value: string | number;
  /** The icon element to display. */
  icon: React.ReactNode;
  /** Optional change details including percentage value and direction. */
  change?: {
    value: number; // Percentage value (e.g., 15.8 for 15.8%)
    isPositive: boolean;
  };
  /** Optional additional CSS classes for the card container. */
  className?: string;
}

/**
 * A card component to display a specific statistic with an icon, title, value,
 * and an optional change indicator.
 *
 * @param {StatsCardProps} props - The props for the component.
 * @returns {React.ReactElement} The rendered stats card component.
 */
const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  change,
  className = "",
}) => {
  // Determine change color and icon based on isPositive
  const changeBgColor = change?.isPositive
    ? "bg-success/10"
    : "bg-destructive/10";
  const changeTextColor = change?.isPositive
    ? "text-success"
    : "text-destructive";

  return (
    <div
      className={`bg-card p-5 rounded-lg shadow-sm border border-border flex flex-col gap-2.5 ${className}`}
      data-testid="stats-card"
    >
      {/* Top Row: Icon and Title */}
      <div className="flex items-center gap-2.5">
        {icon && (
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full bg-muted"
            data-testid="stats-card-icon-container"
          >
            {/* Clone icon to apply specific styles */}
            {React.cloneElement(
              icon as React.ReactElement<{
                className?: string;
                "data-testid"?: string;
              }>,
              {
                className: "h-5 w-5 text-primary",
                "data-testid": "stats-card-icon",
              }
            )}
          </div>
        )}
        <h3
          className="font-medium text-card-foreground"
          data-testid="stats-card-title"
        >
          {title}
        </h3>
      </div>

      {/* Bottom Row: Value and Change */}
      <div className="flex items-end gap-2.5">
        <p
          className="text-3xl font-semibold text-card-foreground"
          data-testid="stats-card-value"
        >
          {value}
        </p>
        {change && (
          <div
            className={`flex items-center gap-1 rounded-[4px] px-2.5 py-1.5 ${changeBgColor} ${changeTextColor}`}
            data-testid="stats-card-change-indicator"
          >
            {/* Use appropriate icon based on change.isPositive */}
            {change.isPositive ? (
              <TrendingUp
                className="w-1.25 h-2.5"
                data-testid="stats-card-change-icon-up"
              />
            ) : (
              <TrendingDown
                className="w-1.25 h-2.5"
                data-testid="stats-card-change-icon-down"
              />
            )}
            <span
              className="text-xs font-medium"
              data-testid="stats-card-change-value"
            >
              {change.value}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
