import { Dumbbell } from "lucide-react";

/** Shared brand mark used on the home page, login screen, and owner nav bar. */
export default function Logo({ dark = false, size = "md" }: { dark?: boolean; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-14 w-14" : size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconSize = size === "lg" ? 26 : size === "sm" ? 16 : 20;
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex ${dims} shrink-0 items-center justify-center rounded-sm bg-gradient-to-br from-amber-300 to-amber-500 shadow-lg shadow-amber-500/30`}
      >
        <Dumbbell size={iconSize} strokeWidth={2.25} className="text-zinc-950" />
      </div>
      <div className="leading-tight">
        <p className={`text-sm font-bold tracking-wide uppercase ${dark ? "text-white" : "text-zinc-900"}`}>
          LA Elite Fitness
        </p>
        <p className={`text-xs font-medium tracking-wide uppercase ${dark ? "text-amber-400" : "text-amber-600"}`}>
          &amp; Power House
        </p>
      </div>
    </div>
  );
}
