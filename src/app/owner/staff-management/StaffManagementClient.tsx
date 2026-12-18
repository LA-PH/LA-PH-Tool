"use client";

import { useEffect, useState } from "react";
import { UserRound, Users } from "lucide-react";

interface Staff {
  id: number;
  name: string;
  active: boolean;
}

export default function StaffManagementClient() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  function load() {
    fetch("/api/staff?all=true")
      .then((r) => r.json())
      .then(setStaff)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage({ type: "error", text: data.error ?? "Could not add staff member." });
      return;
    }
    setNewName("");
    setMessage({ type: "success", text: `${data.name} added.` });
    load();
  }

  async function toggleActive(member: Staff) {
    await fetch(`/api/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !member.active }),
    });
    load();
  }

  function startRename(member: Staff) {
    setEditingId(member.id);
    setEditingName(member.name);
  }

  async function saveRename(id: number) {
    setMessage(null);
    const response = await fetch(`/api/staff/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingName }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage({ type: "error", text: data.error ?? "Could not rename staff member." });
      return;
    }
    setEditingId(null);
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Users className="text-amber-400" size={22} />
          Staff
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Add new staff members, rename existing ones, or deactivate staff who no longer log activities.
        </p>
      </div>

      <form onSubmit={handleAdd} className="card-surface flex gap-3">
        <input
          type="text"
          required
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New staff member name"
          className="field flex-1"
        />
        <button type="submit" className="btn-gold">
          Add
        </button>
      </form>

      {message && (
        <p className={message.type === "success" ? "text-sm text-emerald-400" : "text-sm text-red-400"}>{message.text}</p>
      )}

      <div className="card-surface">
        {loading ? (
          <p className="text-zinc-400">Loading…</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {staff.map((member) => (
              <li key={member.id} className="flex items-center justify-between py-3">
                {editingId === member.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="field flex-1 py-1.5"
                    />
                    <button onClick={() => saveRename(member.id)} className="text-sm font-medium text-amber-400 hover:underline">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-sm text-zinc-400 hover:underline">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="flex items-center gap-2">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          member.active ? "bg-amber-400/15 text-amber-400" : "bg-white/5 text-zinc-500"
                        }`}
                      >
                        <UserRound size={15} />
                      </span>
                      <span className={member.active ? "font-medium text-white" : "text-zinc-500 line-through"}>
                        {member.name}
                      </span>
                    </span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => startRename(member)} className="text-xs font-medium text-amber-400 hover:underline">
                        Rename
                      </button>
                      <button
                        onClick={() => toggleActive(member)}
                        className={`text-xs font-medium hover:underline ${member.active ? "text-red-400" : "text-emerald-400"}`}
                      >
                        {member.active ? "Deactivate" : "Reactivate"}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
