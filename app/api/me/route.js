import { NextResponse } from "next/server";
import { ensureSchema, getCurrentUser } from "../../../lib/auth";

export async function GET() {
  await ensureSchema();
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}
