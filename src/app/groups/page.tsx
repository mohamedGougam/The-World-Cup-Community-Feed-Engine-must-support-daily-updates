"use client";

import { useCallback, useEffect, useState } from "react";
import type { CountryGroup, GroupStatus, PriorityLevel } from "@/lib/types";
import { PrimaryButton, SecondaryButton } from "@/components/PrimaryButton";

const statuses: GroupStatus[] = [
  "active",
  "qualified",
  "eliminated",
  "standby",
];
const priorities: PriorityLevel[] = ["high", "medium", "low"];

export default function GroupsPage() {
  const [groups, setGroups] = useState<CountryGroup[]>([]);
  const [editing, setEditing] = useState<CountryGroup | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/groups");
    setGroups(await res.json());
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await fetch(`/api/groups/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupName: editing.groupName,
          kawnGroupId: editing.kawnGroupId,
          feedEnabled: editing.feedEnabled,
          priorityLevel: editing.priorityLevel,
          status: editing.status,
        }),
      });
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Country groups</h2>
        <p className="text-sm text-slate-600">
          Enable feeds, set priority, and track qualification status. Replace{" "}
          <code className="rounded bg-slate-100 px-1">kawnGroupId</code> when groups
          exist in Kawn.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="max-h-[70vh] overflow-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Feed</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {groups.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {g.countryName}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      ({g.countryCode})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{g.groupName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        g.feedEnabled
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {g.feedEnabled ? "On" : "Off"}
                    </span>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-700">
                    {g.priorityLevel}
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-700">
                    {g.status}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <SecondaryButton
                      className="!py-1 !px-2 !text-xs"
                      onClick={() => setEditing(g)}
                    >
                      Edit
                    </SecondaryButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">
              Edit {editing.countryName}
            </h3>
            <div className="mt-4 space-y-3">
              <label className="block text-sm">
                <span className="text-slate-600">Group name</span>
                <input
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={editing.groupName}
                  onChange={(e) =>
                    setEditing({ ...editing, groupName: e.target.value })
                  }
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">Kawn group id</span>
                <input
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={editing.kawnGroupId}
                  onChange={(e) =>
                    setEditing({ ...editing, kawnGroupId: e.target.value })
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.feedEnabled}
                  onChange={(e) =>
                    setEditing({ ...editing, feedEnabled: e.target.checked })
                  }
                />
                Feed enabled
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">Priority</span>
                <select
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={editing.priorityLevel}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      priorityLevel: e.target.value as PriorityLevel,
                    })
                  }
                >
                  {priorities.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">Status</span>
                <select
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as GroupStatus,
                    })
                  }
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <SecondaryButton onClick={() => setEditing(null)} disabled={saving}>
                Cancel
              </SecondaryButton>
              <PrimaryButton onClick={() => void saveEdit()} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
