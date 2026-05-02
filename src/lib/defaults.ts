import type { AppSettings } from "./types";

export const DEFAULT_SETTINGS: AppSettings = {
  newsApiKey: "",
  sportsApiKey: "",
  dailyScheduleTime: "09:00",
  maxPostsPerDay: 2,
  campaignMode: "always_on",
  kawnApiBaseUrl: "",
  kawnAdminToken: "",
  isMatchDay: false,
};
