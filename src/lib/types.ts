export type GroupStatus = "active" | "qualified" | "eliminated" | "standby";

export type PriorityLevel = "high" | "medium" | "low";

export type CampaignMode = "world_cup" | "post_world_cup" | "always_on";

export type DraftStatus = "draft" | "approved" | "rejected" | "published";

export interface CountryGroup {
  id: string;
  countryName: string;
  countryCode: string;
  groupName: string;
  kawnGroupId: string;
  feedEnabled: boolean;
  priorityLevel: PriorityLevel;
  status: GroupStatus;
}

export interface FeedDraft {
  id: string;
  countryCode: string;
  countryName: string;
  groupName: string;
  title: string;
  body: string;
  sourceName: string;
  sourceUrl: string;
  category: string;
  relevanceScore: number;
  status: DraftStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  newsApiKey: string;
  sportsApiKey: string;
  dailyScheduleTime: string;
  maxPostsPerDay: number;
  campaignMode: CampaignMode;
  kawnApiBaseUrl: string;
  kawnAdminToken: string;
  isMatchDay: boolean;
}

export interface JobMeta {
  lastRunAt: string | null;
  nextRunDescription: string;
}
