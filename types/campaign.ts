export type CampaignStatus = "Active" | "Completed" | "Paused";

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  views: string;
  matches: string;
  engagementRate: string;
  createdOn: string;
  completedValue: number;
  completedMax: number;
  percentageComplete?: number;
  amount?: string;
}

export type CampaignColumnKey =
  | "name"
  | "status"
  | "views"
  | "matches"
  | "engagementRate"
  | "createdOn"
  | "completed"
  | "actions";
