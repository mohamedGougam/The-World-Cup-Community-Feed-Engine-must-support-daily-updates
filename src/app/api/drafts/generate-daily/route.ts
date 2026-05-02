import { NextResponse } from "next/server";
import { runDailyGeneration } from "@/lib/job";

export async function POST() {
  const result = await runDailyGeneration();
  return NextResponse.json(result);
}
