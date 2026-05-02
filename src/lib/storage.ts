import fs from "fs/promises";
import path from "path";
import type { AppSettings, CountryGroup, FeedDraft, JobMeta } from "./types";
import { buildSeedGroups } from "./seedGroups";
import { DEFAULT_SETTINGS } from "./defaults";

const DATA_DIR = path.join(process.cwd(), "data");

const FILES = {
  groups: "groups.json",
  drafts: "drafts.json",
  settings: "settings.json",
  jobMeta: "jobMeta.json",
} as const;

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readRaw<T>(name: string, fallback: T): Promise<T> {
  try {
    const buf = await fs.readFile(path.join(DATA_DIR, name), "utf-8");
    return JSON.parse(buf) as T;
  } catch {
    return fallback;
  }
}

async function writeRaw(name: string, data: unknown) {
  await ensureDir();
  await fs.writeFile(
    path.join(DATA_DIR, name),
    JSON.stringify(data, null, 2),
    "utf-8",
  );
}

export async function initGroupsIfEmpty(): Promise<void> {
  await ensureDir();
  const existing = await readRaw<CountryGroup[] | null>(FILES.groups, null);
  if (!existing || existing.length === 0) {
    await writeRaw(FILES.groups, buildSeedGroups());
  }
}

export async function getGroups(): Promise<CountryGroup[]> {
  await initGroupsIfEmpty();
  return readRaw<CountryGroup[]>(FILES.groups, []);
}

export async function saveGroups(groups: CountryGroup[]) {
  await writeRaw(FILES.groups, groups);
}

export async function getDrafts(): Promise<FeedDraft[]> {
  return readRaw<FeedDraft[]>(FILES.drafts, []);
}

export async function saveDrafts(drafts: FeedDraft[]) {
  await writeRaw(FILES.drafts, drafts);
}

export async function getSettings(): Promise<AppSettings> {
  const s = await readRaw<Partial<AppSettings> | null>(FILES.settings, null);
  if (!s) {
    await writeRaw(FILES.settings, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  }
  return { ...DEFAULT_SETTINGS, ...s };
}

export async function saveSettings(s: AppSettings) {
  await writeRaw(FILES.settings, s);
}

export async function getJobMeta(): Promise<JobMeta> {
  return readRaw<JobMeta>(FILES.jobMeta, {
    lastRunAt: null,
    nextRunDescription: "Scheduler starts with the dev server (see README).",
  });
}

export async function saveJobMeta(meta: JobMeta) {
  await writeRaw(FILES.jobMeta, meta);
}
