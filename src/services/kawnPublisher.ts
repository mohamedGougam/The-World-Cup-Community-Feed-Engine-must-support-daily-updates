import type { CampaignMode, CountryGroup, FeedDraft } from "@/lib/types";

export interface KawnPublishPayload {
  groupId: string;
  title: string;
  body: string;
  sourceName: string;
  sourceUrl: string;
  tags: string[];
}

function buildTags(campaignMode: CampaignMode): string[] {
  const base = ["National Team", "Football", "Country Fans"];
  if (campaignMode === "world_cup") {
    return [...base, "World Cup 2026"];
  }
  return base;
}

export function buildKawnPayload(
  draft: FeedDraft,
  group: CountryGroup,
  campaignMode: CampaignMode,
): KawnPublishPayload {
  return {
    groupId: group.kawnGroupId,
    title: draft.title,
    body: draft.body,
    sourceName: draft.sourceName,
    sourceUrl: draft.sourceUrl,
    tags: buildTags(campaignMode),
  };
}

export interface PublishResult {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
  status?: number;
  responseBody?: string;
}

/**
 * Calls Kawn only when env credentials are present (MVP safety).
 * Set KAWN_API_BASE_URL and KAWN_ADMIN_TOKEN to enable real HTTP publish.
 */
export async function publishToKawn(
  payload: KawnPublishPayload,
): Promise<PublishResult> {
  const base = process.env.KAWN_API_BASE_URL?.replace(/\/$/, "");
  const token = process.env.KAWN_ADMIN_TOKEN;

  if (!base || !token) {
    return {
      ok: true,
      skipped: true,
      reason:
        "Real Kawn API not called: set KAWN_API_BASE_URL and KAWN_ADMIN_TOKEN.",
    };
  }

  const url = `${base}/posts`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      responseBody: text,
      reason: "Kawn API returned an error.",
    };
  }

  return { ok: true, status: res.status, responseBody: text };
}
