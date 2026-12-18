import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";
import { getPeriodRange, PeriodType } from "@/lib/dateRanges";

// Protected: the owner statistics overview (weekly/monthly/annual, per gym and combined).
export async function GET(request: NextRequest) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const { searchParams } = request.nextUrl;
  const periodType = (searchParams.get("period") ?? "month") as PeriodType;
  const referenceParam = searchParams.get("date");
  const gymIdParam = searchParams.get("gymId");
  const referenceDate = referenceParam ? new Date(referenceParam) : new Date();
  const gymId = gymIdParam && gymIdParam !== "all" ? Number(gymIdParam) : null;

  if (!["week", "month", "year"].includes(periodType)) {
    return NextResponse.json({ error: "Invalid period." }, { status: 400 });
  }
  if (Number.isNaN(referenceDate.getTime())) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  const range = getPeriodRange(periodType, referenceDate);
  const gyms = await prisma.gym.findMany({ orderBy: { name: "asc" } });

  const transactionWhere = {
    date: { gte: range.start, lte: range.end },
    ...(gymId ? { gymId } : {}),
  };
  const activityWhere = {
    date: { gte: range.start, lte: range.end },
    ...(gymId ? { gymId } : {}),
  };

  const [transactions, activityLogs] = await Promise.all([
    prisma.transaction.findMany({ where: transactionWhere }),
    prisma.activityLog.findMany({ where: activityWhere }),
  ]);

  const income = transactions.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0);
  const cost = transactions.filter((t) => t.type === "COST").reduce((sum, t) => sum + t.amount, 0);

  const byCategory = (type: "INCOME" | "COST") => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type !== type) continue;
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  };

  const activityByType = (["PT", "GROUP", "REFORMER", "KIDS"] as const).map((activityType) => ({
    activityType,
    quantity: activityLogs
      .filter((log) => log.activityType === activityType)
      .reduce((sum, log) => sum + log.quantity, 0),
  }));

  const trend = range.buckets.map((bucket) => {
    const bucketTransactions = transactions.filter((t) => t.date >= bucket.start && t.date <= bucket.end);
    return {
      label: bucket.label,
      income: bucketTransactions.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0),
      cost: bucketTransactions.filter((t) => t.type === "COST").reduce((sum, t) => sum + t.amount, 0),
    };
  });

  // Gym comparison always covers both gyms for the full period, regardless of the gym filter.
  const allPeriodTransactions = await prisma.transaction.findMany({
    where: { date: { gte: range.start, lte: range.end } },
  });
  const gymComparison = gyms.map((gym) => {
    const gymTransactions = allPeriodTransactions.filter((t) => t.gymId === gym.id);
    const gymIncome = gymTransactions.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0);
    const gymCost = gymTransactions.filter((t) => t.type === "COST").reduce((sum, t) => sum + t.amount, 0);
    return { gymId: gym.id, gymName: gym.name, income: gymIncome, cost: gymCost, profit: gymIncome - gymCost };
  });

  return NextResponse.json({
    period: { start: range.start, end: range.end, buckets: range.buckets },
    summary: { income, cost, profit: income - cost },
    trend,
    incomeByCategory: byCategory("INCOME"),
    costByCategory: byCategory("COST"),
    activityByType,
    gymComparison,
  });
}
