"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { SUGGESTED_COST_CATEGORIES, SUGGESTED_INCOME_CATEGORIES } from "@/lib/constants";

interface Gym {
  id: number;
  name: string;
}

interface Transaction {
  id: number;
  gymId: number;
  gym: Gym;
  type: "INCOME" | "COST";
  category: string;
  amount: number;
  date: string;
  note: string | null;
  enteredBy: string;
}

type DatePreset = "recent" | "week" | "lastWeek" | "month" | "custom";

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: "recent", label: "Recent" },
  { value: "week", label: "This week" },
  { value: "lastWeek", label: "Last week" },
  { value: "month", label: "Last month" },
  { value: "custom", label: "Custom range" },
];

const PRESET_TITLES: Record<DatePreset, string> = {
  recent: "Recent entries",
  week: "This week's entries",
  lastWeek: "Last week's entries",
  month: "Last month's entries",
  custom: "Entries in range",
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

// Monday-based week start, to match the gyms' billing/reporting week.
function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function getPresetRange(preset: DatePreset): { start?: string; end?: string } {
  const now = new Date();
  if (preset === "week") {
    return { start: startOfWeek(now).toISOString().slice(0, 10), end: todayIso() };
  }
  if (preset === "lastWeek") {
    const thisWeekStart = startOfWeek(now);
    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(thisWeekStart);
    lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);
    return { start: lastWeekStart.toISOString().slice(0, 10), end: lastWeekEnd.toISOString().slice(0, 10) };
  }
  if (preset === "month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
  }
  return {};
}

function formatEuro(value: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(value);
}

const emptyForm = {
  gymId: "",
  type: "INCOME" as "INCOME" | "COST",
  category: "",
  amount: "",
  date: todayIso(),
  note: "",
};

export default function FinanceClient() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [gymFilter, setGymFilter] = useState("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("recent");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  function buildTransactionParams() {
    const params = new URLSearchParams();
    if (gymFilter !== "all") params.set("gymId", gymFilter);
    const range = datePreset === "custom" ? { start: customStart, end: customEnd } : getPresetRange(datePreset);
    if (range.start) params.set("startDate", range.start);
    if (range.end) params.set("endDate", range.end);
    return params;
  }

  function loadTransactions() {
    fetch(`/api/transactions?${buildTransactionParams().toString()}`)
      .then((r) => r.json())
      .then(setTransactions);
  }

  useEffect(() => {
    fetch("/api/gyms")
      .then((r) => r.json())
      .then(setGyms);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      try {
        const response = await fetch(`/api/transactions?${buildTransactionParams().toString()}`);
        const data = await response.json();
        if (!cancelled) setTransactions(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gymFilter, datePreset, customStart, customEnd]);

  function startEdit(t: Transaction) {
    setEditingId(t.id);
    setForm({
      gymId: String(t.gymId),
      type: t.type,
      category: t.category,
      amount: String(t.amount),
      date: t.date.slice(0, 10),
      note: t.note ?? "",
    });
    setMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const payload = {
        gymId: Number(form.gymId),
        type: form.type,
        category: form.category,
        amount: Number(form.amount),
        date: form.date,
        note: form.note,
      };
      const response = await fetch(editingId ? `/api/transactions/${editingId}` : "/api/transactions", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage({ type: "error", text: data.error ?? "Something went wrong." });
        return;
      }
      setMessage({ type: "success", text: editingId ? "Entry updated." : "Entry added." });
      cancelEdit();
      loadTransactions();
    } catch {
      setMessage({ type: "error", text: "Could not reach the server." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this entry? This cannot be undone.")) return;
    const response = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (response.ok) {
      loadTransactions();
    }
  }

  const categorySuggestions = form.type === "INCOME" ? SUGGESTED_INCOME_CATEGORIES : SUGGESTED_COST_CATEGORIES;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Wallet className="text-amber-400" size={22} />
          Income &amp; costs
        </h1>
        <p className="mt-1 text-sm text-zinc-400">Record what each income is from, and what each cost is for.</p>
      </div>

      <form onSubmit={handleSubmit} className="card-surface space-y-4">
        <div className="flex items-center gap-2">
          {(["INCOME", "COST"] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setForm((f) => ({ ...f, type: t, category: "" }))}
              className={`rounded-sm px-4 py-1.5 text-sm font-medium transition ${
                form.type === t ? (t === "INCOME" ? "bg-emerald-600 text-white" : "bg-red-600 text-white") : "bg-white/5 text-zinc-300"
              }`}
            >
              {t === "INCOME" ? "Income" : "Cost"}
            </button>
          ))}
          {editingId && (
            <span className="ml-auto rounded-full bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-300">
              Editing entry #{editingId}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Gym</label>
            <select
              required
              value={form.gymId}
              onChange={(e) => setForm((f) => ({ ...f, gymId: e.target.value }))}
              className="field"
            >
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
            <label className="label-text">
              {form.type === "INCOME" ? "What is this income from?" : "What is this cost for?"}
            </label>
            <input
              required
              list="category-suggestions"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              placeholder={form.type === "INCOME" ? "e.g. Memberships" : "e.g. Rent"}
              className="field"
            />
            <datalist id="category-suggestions">
              {categorySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="label-text">Amount (€)</label>
            <input
              type="number"
              min={0.01}
              step={0.01}
              required
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="field"
            />
          </div>

          <div>
            <label className="label-text">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label-text">Note (optional)</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              className="field"
            />
          </div>
        </div>

        {message && (
          <p className={message.type === "success" ? "text-sm text-emerald-400" : "text-sm text-red-400"}>{message.text}</p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="btn-gold">
            {submitting ? "Saving…" : editingId ? "Update entry" : "Add entry"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="btn-outline">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card-surface">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">{PRESET_TITLES[datePreset]}</h2>
          <select value={gymFilter} onChange={(e) => setGymFilter(e.target.value)} className="field w-auto py-1.5 text-sm">
            <option value="all">Both gyms</option>
            {gyms.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap overflow-hidden rounded-sm border border-white/10">
            {DATE_PRESETS.map((p) => (
              <button
                type="button"
                key={p.value}
                onClick={() => setDatePreset(p.value)}
                className={`px-3 py-1.5 text-sm font-medium transition ${
                  datePreset === p.value
                    ? "bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950"
                    : "bg-white/5 text-zinc-300 hover:bg-white/10"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {datePreset === "custom" && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="field w-auto py-1.5 text-sm"
              />
              <span className="text-zinc-500">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="field w-auto py-1.5 text-sm"
              />
            </div>
          )}
        </div>

        {loading ? (
          <p className="mt-4 text-zinc-400">Loading…</p>
        ) : transactions.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">No entries for this range.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-zinc-400">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Gym</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Entered by</th>
                  <th className="py-2 pr-3"></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-white/5 text-zinc-200">
                    <td className="py-2 pr-3 whitespace-nowrap">{t.date.slice(0, 10)}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{t.gym.name}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          t.type === "INCOME" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
                        }`}
                      >
                        {t.type === "INCOME" ? "Income" : "Cost"}
                      </span>
                    </td>
                    <td className="py-2 pr-3">{t.category}</td>
                    <td className="py-2 pr-3 font-medium whitespace-nowrap">{formatEuro(t.amount)}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{t.enteredBy}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <button onClick={() => startEdit(t)} className="mr-2 text-xs font-medium text-amber-400 hover:underline">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(t.id)} className="text-xs font-medium text-red-400 hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
