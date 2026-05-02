import { NextResponse } from "next/server";
import type { AppSettings } from "@/lib/types";
import {
  getJobMeta,
  getSettings,
  saveSettings,
} from "@/lib/storage";
import { DEFAULT_SETTINGS } from "@/lib/defaults";

export async function GET() {
  const settings = await getSettings();
  const job = await getJobMeta();
  return NextResponse.json({ settings, job });
}

export async function PATCH(req: Request) {
  const patch = (await req.json()) as Partial<AppSettings>;
  const current = await getSettings();
  const next: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...current,
    ...patch,
  };
  await saveSettings(next);
  const job = await getJobMeta();
  return NextResponse.json({ settings: next, job });
}
