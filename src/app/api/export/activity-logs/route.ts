import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";
import { toCsv } from "@/lib/csv";

export async function GET(request: NextRequest) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const { searchParams } = request.nextUrl;
  const gymId = searchParams.get("gymId");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const logs = await prisma.activityLog.findMany({
    where: {
      ...(gymId ? { gymId: Number(gymId) } : {}),
      ...(startDate || endDate
        ? {
            date: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate) } : {}),
            },
          }
        : {}),
    },
    include: { gym: true, staff: true },
    orderBy: { date: "asc" },
  });

  const csv = toCsv(
    ["Date", "Gym", "Staff", "Activity", "Quantity", "Note"],
    logs.map((log) => [
      log.date.toISOString().slice(0, 10),
      log.gym.name,
      log.staff.name,
      log.activityType,
      log.quantity,
      log.note ?? "",
    ]),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="activity-logs-export.csv"`,
    },
  });
}
