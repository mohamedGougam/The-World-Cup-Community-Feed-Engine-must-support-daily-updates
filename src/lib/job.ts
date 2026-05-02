import { randomUUID } from "crypto";
import type { AppSettings, CountryGroup, FeedDraft } from "./types";
import { MOCK_NEWS, genericMockForCountry } from "./mockNews";
import { buildKawnPostBody, buildKawnPostTitle } from "./postTemplate";
import {
  getDrafts,
  getGroups,
  getSettings,
  saveDrafts,
  saveJobMeta,
} from "./storage";

function eligibleGroups(groups: CountryGroup[]) {
  return groups.filter(
    (g) =>
      g.feedEnabled &&
      g.status !== "eliminated",
  );
}

function postsPerCountryRange(settings: AppSettings): { min: number; max: number } {
  const cap = Math.max(1, settings.maxPostsPerDay);
  if (settings.isMatchDay) {
    return { min: Math.min(3, cap), max: Math.min(6, cap) };
  }
  return { min: Math.min(1, cap), max: Math.min(2, cap) };
}

function pickCount(min: number, max: number): number {
  if (max <= min) return min;
  return min + Math.floor(Math.random() * (max - min + 1));
}

function newsForCountry(code: string) {
  const specific = MOCK_NEWS.filter((n) => n.countryCodes.includes(code));
  return specific;
}

function recentDuplicate(
  drafts: FeedDraft[],
  countryCode: string,
  sourceUrl: string,
  withinMs: number,
): boolean {
  const cutoff = Date.now() - withinMs;
  return drafts.some(
    (d) =>
      d.countryCode === countryCode &&
      d.sourceUrl === sourceUrl &&
      new Date(d.createdAt).getTime() > cutoff,
  );
}

export interface DailyJobResult {
  created: number;
  skippedDuplicates: number;
  message: string;
}

export async function runDailyGeneration(): Promise<DailyJobResult> {
  const settings = await getSettings();
  const groups = await getGroups();
  const drafts = await getDrafts();
  const eligible = eligibleGroups(groups);
  const { min, max } = postsPerCountryRange(settings);

  let created = 0;
  let skippedDuplicates = 0;
  const nextDrafts = [...drafts];
  const now = new Date().toISOString();

  for (const group of eligible) {
    const n = pickCount(min, max);
    const pool = newsForCountry(group.countryCode);
    let genericIndex = 0;

    for (let i = 0; i < n; i++) {
      const item =
        pool[i] ??
        genericMockForCountry(
          group.countryName,
          group.countryCode,
          genericIndex++,
        );

      if (recentDuplicate(nextDrafts, group.countryCode, item.sourceUrl, 86_400_000)) {
        skippedDuplicates += 1;
        continue;
      }

      const title = buildKawnPostTitle(group.countryName, group.countryCode);
      const body = buildKawnPostBody(group.countryName, item);

      const draft: FeedDraft = {
        id: randomUUID(),
        countryCode: group.countryCode,
        countryName: group.countryName,
        groupName: group.groupName,
        title,
        body,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl,
        category: item.category,
        relevanceScore: item.relevanceScore,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      };
      nextDrafts.unshift(draft);
      created += 1;
    }
  }

  await saveDrafts(nextDrafts);
  await saveJobMeta({
    lastRunAt: now,
    nextRunDescription: `Next run: daily at ${settings.dailyScheduleTime} (server local time)`,
  });

  return {
    created,
    skippedDuplicates,
    message: `Generated ${created} draft(s); skipped ${skippedDuplicates} duplicate(s) in the last 24h.`,
  };
}
