import { NextResponse } from "next/server";
import type { CountryGroup } from "@/lib/types";
import { getGroups, saveGroups } from "@/lib/storage";

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const patch = (await req.json()) as Partial<CountryGroup>;
  const groups = await getGroups();
  const idx = groups.findIndex((g) => g.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Group not found" }, { status: 404 });
  }

  const updated: CountryGroup = {
    ...groups[idx],
    ...patch,
    id: groups[idx].id,
    countryCode: (patch.countryCode ?? groups[idx].countryCode).toUpperCase(),
  };

  groups[idx] = updated;
  await saveGroups(groups);
  return NextResponse.json(updated);
}
