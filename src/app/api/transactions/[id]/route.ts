import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const { id } = await params;
  const transactionId = Number(id);
  if (!Number.isInteger(transactionId)) {
    return NextResponse.json({ error: "Invalid transaction id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const data: {
    gymId?: number;
    type?: "INCOME" | "COST";
    category?: string;
    amount?: number;
    date?: Date;
    note?: string | null;
  } = {};

  if (body?.gymId !== undefined) data.gymId = Number(body.gymId);
  if (body?.type === "INCOME" || body?.type === "COST") data.type = body.type;
  if (typeof body?.category === "string" && body.category.trim()) data.category = body.category.trim();
  if (body?.amount !== undefined) data.amount = Number(body.amount);
  if (typeof body?.date === "string") data.date = new Date(body.date);
  if (body?.note !== undefined) data.note = typeof body.note === "string" && body.note.trim() ? body.note.trim() : null;

  try {
    const transaction = await prisma.transaction.update({ where: { id: transactionId }, data });
    return NextResponse.json(transaction);
  } catch {
    return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const { id } = await params;
  const transactionId = Number(id);
  if (!Number.isInteger(transactionId)) {
    return NextResponse.json({ error: "Invalid transaction id." }, { status: 400 });
  }

  try {
    await prisma.transaction.delete({ where: { id: transactionId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
  }
}
