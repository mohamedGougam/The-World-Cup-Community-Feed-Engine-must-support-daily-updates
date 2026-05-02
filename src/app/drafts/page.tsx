"use client";

import { useCallback, useEffect, useState } from "react";
import type { FeedDraft } from "@/lib/types";
import { PrimaryButton, SecondaryButton } from "@/components/PrimaryButton";

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<FeedDraft[]>([]);
  const [editing, setEditing] = useState<FeedDraft | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/drafts");
    setDrafts(await res.json());
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = async (id: string, body: Partial<FeedDraft>) => {
    setBusyId(id);
    try {
      await fetch(`/api/drafts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const publish = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/drafts/${id}/publish`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Publish failed");
      } else if (data.kawn?.skipped) {
        alert(`Published locally. ${data.kawn.reason ?? ""}`);
      }
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    await patch(editing.id, { title: editing.title, body: editing.body });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Draft feed</h2>
        <p className="text-sm text-slate-600">
          Review Kawn-style posts, approve, edit, reject, or publish to the Kawn
          payload (HTTP only when env credentials exist).
        </p>
      </div>

      <div className="space-y-4">
        {drafts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No drafts yet. Run the daily generator from the dashboard.
          </div>
        ) : (
          drafts.map((d) => (
            <article
              key={d.id}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {d.countryName} · {d.groupName}
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900">
                    {d.title}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-700">
                    {d.status}
                  </span>
                  <span className="rounded-full bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-800">
                    {d.category} · {d.relevanceScore}%
                  </span>
                </div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-sm text-slate-800">
                {d.body}
              </pre>
              <div className="mt-3 text-xs text-slate-500">
                Source: {d.sourceName} — {d.sourceUrl}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <PrimaryButton
                  className="!py-1.5 !text-xs"
                  disabled={busyId === d.id || d.status === "published"}
                  onClick={() => void patch(d.id, { status: "approved" })}
                >
                  Approve
                </PrimaryButton>
                <SecondaryButton
                  className="!py-1.5 !text-xs"
                  disabled={busyId === d.id}
                  onClick={() => setEditing(d)}
                >
                  Edit
                </SecondaryButton>
                <SecondaryButton
                  className="!py-1.5 !text-xs"
                  disabled={busyId === d.id || d.status === "published"}
                  onClick={() => void patch(d.id, { status: "rejected" })}
                >
                  Reject
                </SecondaryButton>
                <PrimaryButton
                  className="!py-1.5 !text-xs"
                  disabled={
                    busyId === d.id ||
                    d.status === "published" ||
                    d.status === "rejected"
                  }
                  onClick={() => void publish(d.id)}
                >
                  Publish
                </PrimaryButton>
              </div>
            </article>
          ))
        )}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-2xl rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Edit draft</h3>
            <label className="mt-4 block text-sm">
              <span className="text-slate-600">Title</span>
              <input
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
              />
            </label>
            <label className="mt-3 block text-sm">
              <span className="text-slate-600">Body</span>
              <textarea
                className="mt-1 min-h-[200px] w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                value={editing.body}
                onChange={(e) =>
                  setEditing({ ...editing, body: e.target.value })
                }
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <SecondaryButton onClick={() => setEditing(null)}>Cancel</SecondaryButton>
              <PrimaryButton onClick={() => void saveEdit()}>Save</PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
