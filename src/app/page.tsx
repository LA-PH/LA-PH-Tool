import Link from "next/link";
import { ArrowRight, Dumbbell, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";

export default function Home() {
  return (
    <div className="premium-backdrop flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className="w-full max-w-3xl text-center">
        <div className="flex justify-center">
          <Logo dark size="lg" />
        </div>

        <h1 className="mt-10 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">
            LA Elite Fitness
          </span>{" "}
          &amp; Power House
        </h1>
        <p className="mt-4 text-lg text-zinc-400">Gym management &amp; activity tracking</p>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          <Link
            href="/staff"
            className="group relative flex flex-col items-center gap-4 rounded-sm border border-white/10 bg-white/5 p-10 shadow-2xl shadow-black/40 backdrop-blur-xl transition hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-white/[0.07]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-sm bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
              <Dumbbell size={28} className="text-white" strokeWidth={2.25} />
            </span>
            <span className="text-xl font-bold text-white">Staff</span>
            <span className="text-sm text-zinc-400">Log today&apos;s PT, Group, Reformer or Kids activity</span>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-emerald-400 opacity-0 transition group-hover:opacity-100">
              Get started <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            href="/owner"
            className="group relative flex flex-col items-center gap-4 rounded-sm border border-white/10 bg-white/5 p-10 shadow-2xl shadow-black/40 backdrop-blur-xl transition hover:-translate-y-1 hover:border-amber-400/40 hover:bg-white/[0.07]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-sm bg-gradient-to-br from-amber-300 to-amber-500 shadow-lg shadow-amber-500/30">
              <ShieldCheck size={28} className="text-zinc-950" strokeWidth={2.25} />
            </span>
            <span className="text-xl font-bold text-white">Owner / Admin</span>
            <span className="text-sm text-zinc-400">Income, costs and statistics (password required)</span>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-amber-400 opacity-0 transition group-hover:opacity-100">
              Sign in <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
