import React from "react";

// Define possible status types
export type BadgeStatus =
  | "Active"
  | "Completed"
  | "Paused"
  | "Pending"
  | string; // Allow string for flexibility

interface StatusBadgeProps {
  status: BadgeStatus;
  className?: string;
}

/**
 * Displays a status badge with appropriate coloring based on the status type.
 * Supports 'Active', 'Completed', 'Paused', 'Pending', and defaults.
 *
 * @param {StatusBadgeProps} props - The props for the component.
 * @returns {React.ReactElement} The rendered status badge component.
 */
const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className = "",
}) => {
  let bgColor = "bg-muted"; // Default background
  let textColor = "text-muted-foreground"; // Default text color

  switch (status) {
    case "Active":
      bgColor = "bg-primary/20";
      textColor = "text-primary";
      break;
    case "Completed":
      bgColor = "bg-success/10";
      textColor = "text-success";
      break;
    case "Paused":
      bgColor = "bg-orange-100 dark:bg-orange-900/30"; // Example warning/paused color
      textColor = "text-orange-600 dark:text-orange-400";
      break;
    case "Pending":
      bgColor = "bg-yellow-100 dark:bg-yellow-900/30"; // Example pending color
      textColor = "text-yellow-600 dark:text-yellow-400";
      break;
    // Add more cases as needed
  }

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${bgColor} ${textColor} ${className}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
