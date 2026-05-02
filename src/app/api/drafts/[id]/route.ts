import { NextResponse } from "next/server";
import type { FeedDraft } from "@/lib/types";
import { getDrafts, saveDrafts } from "@/lib/storage";

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const patch = (await req.json()) as Partial<FeedDraft>;
  const drafts = await getDrafts();
  const idx = drafts.findIndex((d) => d.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  }

  const now = new Date().toISOString();
  const updated: FeedDraft = {
    ...drafts[idx],
    ...patch,
    id: drafts[idx].id,
    updatedAt: now,
  };

  drafts[idx] = updated;
  await saveDrafts(drafts);
  return NextResponse.json(updated);
}
