"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Dumbbell, XCircle } from "lucide-react";
import { ACTIVITY_TYPES } from "@/lib/constants";
import Logo from "@/components/Logo";

interface Gym {
  id: number;
  name: string;
}

interface Staff {
  id: number;
  name: string;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function StaffPage() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);

  const [staffId, setStaffId] = useState("");
  const [gymId, setGymId] = useState("");
  const [activityType, setActivityType] = useState("");
  const [date, setDate] = useState(todayIso());
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/gyms").then((r) => r.json()),
      fetch("/api/staff").then((r) => r.json()),
    ])
      .then(([gymsData, staffData]) => {
        setGyms(gymsData);
        setStaff(staffData);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/activity-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: Number(staffId), gymId: Number(gymId), activityType, date, quantity, note }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage({ type: "error", text: data.error ?? "Something went wrong." });
        return;
      }
      setMessage({ type: "success", text: "Activity recorded. Thank you!" });
      setActivityType("");
      setQuantity(1);
      setNote("");
    } catch {
      setMessage({ type: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="premium-backdrop flex flex-1 flex-col items-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft size={15} /> Back to home
        </Link>

        <div className="mt-6 flex justify-center">
          <Logo dark />
        </div>

        <div className="mt-6 text-center">
          <h1 className="flex items-center justify-center gap-2 text-2xl font-bold text-white">
            <Dumbbell className="text-emerald-400" size={22} />
            Log an activity
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            No password needed — just choose your name and fill in today&apos;s record.
          </p>
        </div>

        {loading ? (
          <p className="mt-8 text-center text-zinc-400">Loading…</p>
        ) : (
          <form onSubmit={handleSubmit} className="card-surface mt-8 space-y-5">
            <div>
              <label className="label-text">Your name</label>
              <select required value={staffId} onChange={(e) => setStaffId(e.target.value)} className="field">
                <option value="" disabled>
                  Choose your name
                </option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Gym</label>
              <select required value={gymId} onChange={(e) => setGymId(e.target.value)} className="field">
                <option value="" disabled>
                  Choose gym
                </option>
                {gyms.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Activity</label>
              <select
                required
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="field"
              >
                <option value="" disabled>
                  Choose activity
                </option>
                {ACTIVITY_TYPES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="field"
                />
              </div>
              <div>
                <label className="label-text">How many sessions</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="field"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Note (optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. client name, anything worth noting"
                className="field"
              />
            </div>

            {message && (
              <p
                className={`flex items-center gap-1.5 text-sm ${
                  message.type === "success" ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {message.type === "success" ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {message.text}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-gold w-full">
              {submitting ? "Saving…" : "Save record"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
