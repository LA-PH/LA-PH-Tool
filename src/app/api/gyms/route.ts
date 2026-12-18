import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Public: both the staff activity form and the owner finance form need the gym list.
export async function GET() {
  const gyms = await prisma.gym.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(gyms);
}
