"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  PieChart as PieChartIcon,
  Scale,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";

interface Gym {
  id: number;
  name: string;
}

interface StatsResponse {
  period: { start: string; end: string; buckets: { label: string; start: string; end: string }[] };
  summary: { income: number; cost: number; profit: number };
  trend: { label: string; income: number; cost: number }[];
  incomeByCategory: { category: string; amount: number }[];
  costByCategory: { category: string; amount: number }[];
  activityByType: { activityType: string; quantity: number }[];
  gymComparison: { gymId: number; gymName: string; income: number; cost: number; profit: number }[];
}

const PERIODS = [
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Annual" },
] as const;

const PIE_COLORS = ["#10b981", "#38bdf8", "#f59e0b", "#f87171", "#a78bfa", "#22d3ee", "#f472b6", "#a3e635"];

const CHART_GRID_STROKE = "rgba(255, 255, 255, 0.08)";
const CHART_AXIS_LINE = { stroke: "rgba(255, 255, 255, 0.15)" };
const CHART_TICK = { fontSize: 12, fill: "#a1a1aa" };
const CHART_TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4 },
  labelStyle: { color: "#e4e4e7" },
  itemStyle: { color: "#e4e4e7" },
};
const CHART_LEGEND_STYLE = { color: "#a1a1aa", fontSize: 12 };

function formatEuro(value: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(value);
}

function euroTooltipFormatter(value: unknown) {
  const numeric = Array.isArray(value) ? value[0] : value;
  return formatEuro(Number(numeric));
}

export default function DashboardClient() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");
  const [referenceDate, setReferenceDate] = useState(() => new Date());
  const [gymId, setGymId] = useState("all");
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/gyms")
      .then((r) => r.json())
      .then(setGyms);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadStats() {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        period,
        date: referenceDate.toISOString(),
        gymId,
      });
      try {
        const response = await fetch(`/api/stats?${params.toString()}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Failed to load stats.");
        if (!cancelled) setStats(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load stats.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadStats();
    return () => {
      cancelled = true;
    };
  }, [period, referenceDate, gymId]);

  const periodLabel = useMemo(() => {
    if (!stats) return "";
    const start = new Date(stats.period.start);
    const end = new Date(stats.period.end);
    const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    return `${fmt(start)} – ${fmt(end)}`;
  }, [stats]);

  function shiftPeriod(direction: 1 | -1) {
    const next = new Date(referenceDate);
    if (period === "week") next.setDate(next.getDate() + 7 * direction);
    else if (period === "month") next.setMonth(next.getMonth() + direction);
    else next.setFullYear(next.getFullYear() + direction);
    setReferenceDate(next);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Statistics overview</h1>
        <p className="mt-1 text-sm text-zinc-400">Income, costs and staff activity across the selected period.</p>
      </div>

      <div className="card-surface flex flex-wrap items-center gap-3 !p-4">
        <div className="flex overflow-hidden rounded-sm border border-white/10">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 text-sm font-medium transition ${
                period === p.value
                  ? "bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950"
                  : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftPeriod(-1)}
            className="rounded-sm border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10"
            aria-label="Previous period"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-[200px] text-center text-sm font-medium text-zinc-300">{periodLabel || "…"}</span>
          <button
            onClick={() => shiftPeriod(1)}
            className="rounded-sm border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10"
            aria-label="Next period"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setReferenceDate(new Date())}
            className="rounded-sm border border-white/10 px-2.5 py-1.5 text-sm text-zinc-300 hover:bg-white/10"
          >
            Today
          </button>
        </div>

        <select
          value={gymId}
          onChange={(e) => setGymId(e.target.value)}
          className="field ml-auto w-auto py-1.5 text-sm"
        >
          <option value="all">Both gyms</option>
          {gyms.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-sm border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
      {loading && !stats && <p className="text-zinc-400">Loading statistics…</p>}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Income" value={formatEuro(stats.summary.income)} tone="emerald" icon={TrendingUp} />
            <StatCard label="Costs" value={formatEuro(stats.summary.cost)} tone="red" icon={TrendingDown} />
            <StatCard
              label="Profit"
              value={formatEuro(stats.summary.profit)}
              tone={stats.summary.profit >= 0 ? "gold" : "red"}
              icon={Trophy}
            />
          </div>

          <ChartCard title="Income vs costs over time" icon={BarChart3}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID_STROKE} />
                <XAxis dataKey="label" tick={CHART_TICK} axisLine={CHART_AXIS_LINE} tickLine={false} />
                <YAxis tick={CHART_TICK} axisLine={CHART_AXIS_LINE} tickLine={false} />
                <Tooltip formatter={euroTooltipFormatter} {...CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={CHART_LEGEND_STYLE} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" name="Cost" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Income by source" icon={PieChartIcon}>
              <BreakdownPie data={stats.incomeByCategory} dataKey="amount" nameKey="category" />
            </ChartCard>
            <ChartCard title="Costs by category" icon={PieChartIcon}>
              <BreakdownPie data={stats.costByCategory} dataKey="amount" nameKey="category" />
            </ChartCard>
          </div>

          <ChartCard title="Staff activity (sessions logged)" icon={Activity}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.activityByType}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID_STROKE} />
                <XAxis dataKey="activityType" tick={CHART_TICK} axisLine={CHART_AXIS_LINE} tickLine={false} />
                <YAxis tick={CHART_TICK} axisLine={CHART_AXIS_LINE} tickLine={false} allowDecimals={false} />
                <Tooltip {...CHART_TOOLTIP_STYLE} />
                <Bar dataKey="quantity" name="Sessions" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Gym comparison (this period)" icon={Scale}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.gymComparison}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID_STROKE} />
                <XAxis dataKey="gymName" tick={CHART_TICK} axisLine={CHART_AXIS_LINE} tickLine={false} />
                <YAxis tick={CHART_TICK} axisLine={CHART_AXIS_LINE} tickLine={false} />
                <Tooltip formatter={euroTooltipFormatter} {...CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={CHART_LEGEND_STYLE} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" name="Cost" fill="#f87171" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </>
      )}
    </div>
  );
}

const STAT_TONES = {
  emerald: { icon: "bg-emerald-500/15 text-emerald-400", text: "text-emerald-400" },
  red: { icon: "bg-red-500/15 text-red-400", text: "text-red-400" },
  gold: { icon: "bg-amber-400/15 text-amber-400", text: "text-amber-400" },
};

function StatCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  tone: keyof typeof STAT_TONES;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}) {
  const colors = STAT_TONES[tone];
  return (
    <div className="card-surface flex items-start gap-4">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-sm ${colors.icon}`}>
        <Icon size={20} />
      </span>
      <div>
        <p className="text-sm font-medium text-zinc-400">{label}</p>
        <p className={`mt-0.5 text-2xl font-bold ${colors.text}`}>{value}</p>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="card-surface">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-300">
        <Icon size={16} className="text-amber-400" />
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function BreakdownPie({
  data,
  dataKey,
  nameKey,
}: {
  data: Record<string, string | number>[];
  dataKey: string;
  nameKey: string;
}) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-zinc-400">No entries for this period.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey={dataKey} nameKey={nameKey} outerRadius={90} label={(entry) => String(entry.name ?? "")}>
          {data.map((_, index) => (
            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={euroTooltipFormatter} {...CHART_TOOLTIP_STYLE} />
        <Legend wrapperStyle={CHART_LEGEND_STYLE} />
      </PieChart>
    </ResponsiveContainer>
  );
}
