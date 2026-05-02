import { NextResponse } from "next/server";
import { getDrafts, getGroups, getSettings, saveDrafts } from "@/lib/storage";
import {
  buildKawnPayload,
  publishToKawn,
} from "@/services/kawnPublisher";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const [drafts, groups, settings] = await Promise.all([
    getDrafts(),
    getGroups(),
    getSettings(),
  ]);

  const idx = drafts.findIndex((d) => d.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  }

  const draft = drafts[idx];
  const group = groups.find((g) => g.countryCode === draft.countryCode);
  if (!group) {
    return NextResponse.json(
      { error: "Matching country group not found" },
      { status: 400 },
    );
  }

  const payload = buildKawnPayload(draft, group, settings.campaignMode);
  const result = await publishToKawn(payload);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.reason, details: result.responseBody },
      { status: 502 },
    );
  }

  const now = new Date().toISOString();
  const published = {
    ...draft,
    status: "published" as const,
    updatedAt: now,
  };
  drafts[idx] = published;
  await saveDrafts(drafts);

  return NextResponse.json({ draft: published, kawn: result });
}
