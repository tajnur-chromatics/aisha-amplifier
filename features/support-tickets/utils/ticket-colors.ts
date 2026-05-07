/**
 * Shared color utility functions for support ticket UI components.
 * Returns Tailwind CSS class strings for priority and status badges.
 */

export const getPriorityColor = (priority: number): string => {
  switch (priority) {
    case 3: // High
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    case 2: // Medium
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case 1: // Low
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};

export const getStatusColor = (status: number): string => {
  switch (status) {
    case 1: // Open
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case 2: // In Progress
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    case 3: // Resolved
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case 4: // Closed
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    case 5: // Reopened
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};
