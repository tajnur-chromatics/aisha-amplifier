/**
 * Type for notification category
 */
export type NotificationType = "job_complete" | "error" | "info";

/**
 * Notification type definition
 */
export interface Notification {
  /** Unique identifier for the notification */
  notification_id: string;
  /** Type of notification */
  type: NotificationType;
  /** Notification message content */
  message: string;
  /** Related job ID if applicable */
  job_id: string | null;
  /** Creation date of the notification */
  created_at: string;
  /** Whether the notification has been read */
  read: boolean;
}
