"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppSettings, CountryGroup, FeedDraft, JobMeta } from "@/lib/types";
import { PrimaryButton, SecondaryButton } from "@/components/PrimaryButton";

type SettingsResponse = { settings: AppSettings; job: JobMeta };

function countByStatus(drafts: FeedDraft[]) {
  return drafts.reduce(
    (acc, d) => {
      acc[d.status] += 1;
      return acc;
    },
    { draft: 0, approved: 0, rejected: 0, published: 0 },
  );
}

export default function DashboardPage() {
  const [groups, setGroups] = useState<CountryGroup[]>([]);
  const [drafts, setDrafts] = useState<FeedDraft[]>([]);
  const [bundle, setBundle] = useState<SettingsResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [g, d, s] = await Promise.all([
      fetch("/api/groups").then((r) => r.json()),
      fetch("/api/drafts").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json()),
    ]);
    setGroups(g as CountryGroup[]);
    setDrafts(d as FeedDraft[]);
    setBundle(s as SettingsResponse);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const runDaily = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/drafts/generate-daily", { method: "POST" });
      const data = await res.json();
      setMsg(data.message ?? "Done.");
      await load();
    } catch {
      setMsg("Generation failed.");
    } finally {
      setBusy(false);
    }
  };

  const c = countByStatus(drafts);
  const modeLabel =
    bundle?.settings.campaignMode === "world_cup"
      ? "World Cup Mode"
      : bundle?.settings.campaignMode === "post_world_cup"
        ? "Post World Cup Mode"
        : "Always-On Mode";

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-600">
            Overview of groups, drafts, automation, and campaign mode.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SecondaryButton onClick={() => void load()} disabled={busy}>
            Refresh
          </SecondaryButton>
          <PrimaryButton onClick={() => void runDaily()} disabled={busy}>
            {busy ? "Running…" : "Run daily generator"}
          </PrimaryButton>
        </div>
      </div>

      {msg ? (
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
          {msg}
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Country groups" value={groups.length} hint="Seeded teams" />
        <StatCard label="Draft posts" value={c.draft} hint="Awaiting review" />
        <StatCard label="Approved posts" value={c.approved} hint="Ready to publish" />
        <StatCard label="Rejected posts" value={c.rejected} hint="Archived decision" />
        <StatCard label="Published posts" value={c.published} hint="Sent to Kawn flow" />
        <StatCard label="Campaign mode" value={modeLabel} hint="Content strategy" isText />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Automation</h3>
          <dl className="mt-3 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between gap-4">
              <dt>Last run</dt>
              <dd className="text-right font-medium text-slate-900">
                {bundle?.job.lastRunAt
                  ? new Date(bundle.job.lastRunAt).toLocaleString()
                  : "Not run yet"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Schedule</dt>
              <dd className="text-right font-medium text-slate-900">
                Daily at {bundle?.settings.dailyScheduleTime ?? "—"} (server time)
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Next run</dt>
              <dd className="text-right text-slate-700">
                {bundle?.job.nextRunDescription ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Match day intensity</dt>
              <dd className="text-right font-medium text-slate-900">
                {bundle?.settings.isMatchDay ? "On (3–6 posts)" : "Off (1–2 posts)"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Flutter integration</h3>
          <p className="mt-2 text-sm text-slate-600">
            Use the JSON APIs from your Flutter app:{" "}
            <code className="rounded bg-slate-100 px-1">/api/groups</code>,{" "}
            <code className="rounded bg-slate-100 px-1">/api/drafts</code>,{" "}
            <code className="rounded bg-slate-100 px-1">/api/settings</code>.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Publishing to Kawn is gated by{" "}
            <code className="rounded bg-slate-100 px-1">KAWN_API_BASE_URL</code> and{" "}
            <code className="rounded bg-slate-100 px-1">KAWN_ADMIN_TOKEN</code> in{" "}
            <code className="rounded bg-slate-100 px-1">.env.local</code>.
          </p>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  isText,
}: {
  label: string;
  value: string | number;
  hint: string;
  isText?: boolean;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div
        className={`mt-2 font-semibold text-slate-900 ${isText ? "text-base leading-snug" : "text-2xl"}`}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-slate-500">{hint}</div>
    </div>
  );
}
