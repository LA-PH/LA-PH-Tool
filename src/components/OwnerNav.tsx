import Link from "next/link";
import { Download, LayoutDashboard, Users, Wallet } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import Logo from "@/components/Logo";
import type { SessionPayload } from "@/lib/session";

const TABS = [
  { href: "/owner", label: "Dashboard", icon: LayoutDashboard },
  { href: "/owner/finance", label: "Income & Costs", icon: Wallet },
  { href: "/owner/staff-management", label: "Staff", icon: Users },
  { href: "/owner/export", label: "Export", icon: Download },
];

export default function OwnerNav({ session, active }: { session: SessionPayload; active: string }) {
  return (
    <header className="border-b border-white/10 bg-zinc-950">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/">
          <Logo dark size="sm" />
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950 shadow-md shadow-amber-500/20"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-400">
            Signed in as <span className="font-semibold text-white">{session.name}</span>
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
