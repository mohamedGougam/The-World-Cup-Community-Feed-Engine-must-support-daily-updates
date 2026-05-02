import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import type { CountryGroup } from "@/lib/types";
import { getGroups, saveGroups } from "@/lib/storage";

export async function GET() {
  const groups = await getGroups();
  return NextResponse.json(groups);
}

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<CountryGroup>;
  const groups = await getGroups();

  const countryName = body.countryName?.trim();
  const countryCode = body.countryCode?.trim().toUpperCase();
  if (!countryName || !countryCode) {
    return NextResponse.json(
      { error: "countryName and countryCode are required" },
      { status: 400 },
    );
  }

  const group: CountryGroup = {
    id: body.id ?? randomUUID(),
    countryName,
    countryCode,
    groupName: body.groupName ?? `${countryName} National Team Fans`,
    kawnGroupId:
      body.kawnGroupId ?? `placeholder-${countryCode.toLowerCase()}-kawn-group`,
    feedEnabled: body.feedEnabled ?? true,
    priorityLevel: body.priorityLevel ?? "medium",
    status: body.status ?? "standby",
  };

  groups.push(group);
  await saveGroups(groups);
  return NextResponse.json(group, { status: 201 });
}
