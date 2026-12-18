"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:border-white/30 hover:bg-white/5 hover:text-white disabled:opacity-50"
    >
      <LogOut size={14} />
      {loading ? "Signing out…" : "Log out"}
    </button>
  );
}
