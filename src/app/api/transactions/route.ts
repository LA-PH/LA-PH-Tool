import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";

// Protected: income/cost figures are only visible to owners/admin.
export async function GET(request: NextRequest) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const { searchParams } = request.nextUrl;
  const gymId = searchParams.get("gymId");
  const type = searchParams.get("type");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const transactions = await prisma.transaction.findMany({
    where: {
      ...(gymId ? { gymId: Number(gymId) } : {}),
      ...(type ? { type: type as "INCOME" | "COST" } : {}),
      ...(startDate || endDate
        ? {
            date: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate) } : {}),
            },
          }
        : {}),
    },
    include: { gym: true },
    orderBy: { date: "desc" },
    take: 200,
  });

  return NextResponse.json(transactions);
}

// Protected: entering income/cost figures requires the owner/admin password.
export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const body = await request.json().catch(() => null);
  const gymId = Number(body?.gymId);
  const type = body?.type;
  const category = typeof body?.category === "string" ? body.category.trim() : "";
  const amount = Number(body?.amount);
  const date = typeof body?.date === "string" ? body.date : "";
  const note = typeof body?.note === "string" && body.note.trim() ? body.note.trim() : null;

  if (!Number.isInteger(gymId)) {
    return NextResponse.json({ error: "A valid gym is required." }, { status: 400 });
  }
  if (type !== "INCOME" && type !== "COST") {
    return NextResponse.json({ error: "Type must be INCOME or COST." }, { status: 400 });
  }
  if (!category) {
    return NextResponse.json({ error: "Category is required." }, { status: 400 });
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });
  }
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return NextResponse.json({ error: "A valid date is required." }, { status: 400 });
  }

  const transaction = await prisma.transaction.create({
    data: {
      gymId,
      type,
      category,
      amount,
      date: parsedDate,
      note,
      enteredBy: session.name,
    },
  });

  return NextResponse.json(transaction, { status: 201 });
}
