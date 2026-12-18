import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSession, requireSession } from "@/lib/auth";

// Public: the staff activity form needs the active staff list for its dropdown.
// Pass ?all=true (used by the owner staff-management screen) to include inactive staff too.
export async function GET(request: NextRequest) {
  const includeInactive = request.nextUrl.searchParams.get("all") === "true";
  const staff = await prisma.staffMember.findMany({
    where: includeInactive ? {} : { active: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(staff);
}

// Protected: only owners/admin can add new staff members.
export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (!isSession(session)) return session;

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  const existing = await prisma.staffMember.findUnique({ where: { name } });
  if (existing) {
    if (existing.active) {
      return NextResponse.json({ error: "A staff member with this name already exists." }, { status: 409 });
    }
    // Re-activate a previously deactivated staff member instead of creating a duplicate.
    const reactivated = await prisma.staffMember.update({
      where: { id: existing.id },
      data: { active: true },
    });
    return NextResponse.json(reactivated, { status: 200 });
  }

  const staff = await prisma.staffMember.create({ data: { name } });
  return NextResponse.json(staff, { status: 201 });
}
