"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, XCircle } from "lucide-react";
import { ADMIN_NAMES, OWNER_NAMES } from "@/lib/constants";
import Logo from "@/components/Logo";

const ALL_NAMES = [...OWNER_NAMES, ...ADMIN_NAMES];

export default function OwnerLoginPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not sign in.");
        return;
      }
      // Fetch the dashboard afresh with the new session cookie, avoiding stale router data.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/owner";
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="premium-backdrop flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft size={15} /> Back to home
        </Link>

        <div className="mt-6 flex justify-center">
          <Logo dark />
        </div>

        <div className="mt-6 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-sm bg-gradient-to-br from-amber-300 to-amber-500 shadow-lg shadow-amber-500/30">
            <Lock size={22} className="text-zinc-950" strokeWidth={2.25} />
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white">Owner / Admin sign in</h1>
          <p className="mt-1 text-sm text-zinc-400">Income, costs and statistics are password-protected.</p>
        </div>

        <form onSubmit={handleSubmit} className="card-surface mt-8 space-y-5">
          <div>
            <label className="label-text">Who are you?</label>
            <select required value={name} onChange={(e) => setName(e.target.value)} className="field">
              <option value="" disabled>
                Choose your name
              </option>
              {ALL_NAMES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-sm text-red-400">
              <XCircle size={16} /> {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-gold w-full">
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
