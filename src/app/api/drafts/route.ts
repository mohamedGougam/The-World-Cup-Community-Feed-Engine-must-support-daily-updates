import { NextResponse } from "next/server";
import { getDrafts } from "@/lib/storage";

export async function GET() {
  const drafts = await getDrafts();
  return NextResponse.json(drafts);
}
