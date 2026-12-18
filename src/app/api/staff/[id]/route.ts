import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Protected: owners/admin can rename a staff member or toggle active/inactive.
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const { id } = await params;
  const staffId = Number(id);
  if (!Number.isInteger(staffId)) {
    return NextResponse.json({ error: "Invalid staff id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const data: { name?: string; active?: boolean } = {};

  if (body?.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    }
    data.name = name;
  }
  if (body?.active !== undefined) {
    data.active = Boolean(body.active);
  }

  try {
    const staff = await prisma.staffMember.update({ where: { id: staffId }, data });
    return NextResponse.json(staff);
  } catch {
    return NextResponse.json({ error: "Staff member not found, or name already in use." }, { status: 400 });
  }
}
