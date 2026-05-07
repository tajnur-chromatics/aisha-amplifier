import { NotificationMetaData } from "../types/notification-types";

export const parseNotificationMetaData = (
  metaData?: string
): NotificationMetaData | null => {
  if (!metaData) return null;
  try {
    return JSON.parse(metaData) as NotificationMetaData;
  } catch (error) {
    console.error("Invalid notification metadata:", error);
    return null;
  }
};