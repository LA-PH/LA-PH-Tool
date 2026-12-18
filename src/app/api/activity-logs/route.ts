import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";

// Protected: raw activity logs feed into the owner statistics overview.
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
    orderBy: { date: "desc" },
    take: 200,
  });

  return NextResponse.json(logs);
}

// Public: any of the 7 staff members can log an activity without a password.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const staffId = Number(body?.staffId);
  const gymId = Number(body?.gymId);
  const activityType = body?.activityType;
  const date = typeof body?.date === "string" ? body.date : "";
  const quantity = body?.quantity !== undefined ? Number(body.quantity) : 1;
  const note = typeof body?.note === "string" && body.note.trim() ? body.note.trim() : null;

  if (!Number.isInteger(staffId)) {
    return NextResponse.json({ error: "Please choose your name." }, { status: 400 });
  }
  if (!Number.isInteger(gymId)) {
    return NextResponse.json({ error: "Please choose a gym." }, { status: 400 });
  }
  if (!["PT", "GROUP", "REFORMER", "KIDS"].includes(activityType)) {
    return NextResponse.json({ error: "Please choose an activity." }, { status: 400 });
  }
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return NextResponse.json({ error: "A valid date is required." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json({ error: "Quantity must be a positive whole number." }, { status: 400 });
  }

  const staff = await prisma.staffMember.findUnique({ where: { id: staffId } });
  if (!staff || !staff.active) {
    return NextResponse.json({ error: "Staff member not found or inactive." }, { status: 400 });
  }

  const log = await prisma.activityLog.create({
    data: { staffId, gymId, activityType, date: parsedDate, quantity, note },
  });

  return NextResponse.json(log, { status: 201 });
}
