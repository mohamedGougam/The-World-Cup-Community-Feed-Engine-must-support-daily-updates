"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppSettings, CampaignMode, JobMeta } from "@/lib/types";
import { PrimaryButton, SecondaryButton } from "@/components/PrimaryButton";

type Bundle = { settings: AppSettings; job: JobMeta };

const modes: { id: CampaignMode; label: string }[] = [
  { id: "always_on", label: "Always-On Mode (default)" },
  { id: "world_cup", label: "World Cup Mode" },
  { id: "post_world_cup", label: "Post World Cup Mode" },
];

export default function SettingsPage() {
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [form, setForm] = useState<AppSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/settings");
    const data = (await res.json()) as Bundle;
    setBundle(data);
    setForm(data.settings);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as Bundle;
      setBundle(data);
      setForm(data.settings);
      setMsg("Settings saved. Restart dev server to apply a new cron time.");
    } catch {
      setMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="text-sm text-slate-600">Loading settings…</div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-600">
          API keys are placeholders for MVP. Real Kawn HTTP publish uses env vars
          only.
        </p>
      </div>

      {msg ? (
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
          {msg}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">API credentials</h3>
          <label className="block text-sm">
            <span className="text-slate-600">News API key (placeholder)</span>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.newsApiKey}
              onChange={(e) =>
                setForm({ ...form, newsApiKey: e.target.value })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Sports API key (placeholder)</span>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.sportsApiKey}
              onChange={(e) =>
                setForm({ ...form, sportsApiKey: e.target.value })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Kawn API base URL (UI only)</span>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.kawnApiBaseUrl}
              onChange={(e) =>
                setForm({ ...form, kawnApiBaseUrl: e.target.value })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Kawn admin token (UI only)</span>
            <input
              type="password"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.kawnAdminToken}
              onChange={(e) =>
                setForm({ ...form, kawnAdminToken: e.target.value })
              }
            />
          </label>
        </div>

        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Automation</h3>
          <label className="block text-sm">
            <span className="text-slate-600">Daily schedule (HH:mm, server time)</span>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.dailyScheduleTime}
              onChange={(e) =>
                setForm({ ...form, dailyScheduleTime: e.target.value })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Max posts per country / day</span>
            <input
              type="number"
              min={1}
              max={12}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.maxPostsPerDay}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxPostsPerDay: Number(e.target.value) || 1,
                })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Campaign mode</span>
            <select
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.campaignMode}
              onChange={(e) =>
                setForm({
                  ...form,
                  campaignMode: e.target.value as CampaignMode,
                })
              }
            >
              {modes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isMatchDay}
              onChange={(e) =>
                setForm({ ...form, isMatchDay: e.target.checked })
              }
            />
            Match day (increases volume to 3–6 where configured)
          </label>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">Job status</h3>
        <dl className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-slate-500">Last run</dt>
            <dd className="font-medium text-slate-900">
              {bundle?.job.lastRunAt
                ? new Date(bundle.job.lastRunAt).toLocaleString()
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Next run hint</dt>
            <dd className="text-slate-800">{bundle?.job.nextRunDescription}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap gap-2">
        <SecondaryButton onClick={() => void load()} disabled={saving}>
          Reload
        </SecondaryButton>
        <PrimaryButton onClick={() => void save()} disabled={saving}>
          {saving ? "Saving…" : "Save settings"}
        </PrimaryButton>
      </div>
    </div>
  );
}
