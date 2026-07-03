import { NextResponse } from "next/server";
import { clearSession, ensureSchema } from "../../../lib/auth";

export async function POST() {
  await ensureSchema();
  await clearSession();
  return NextResponse.json({ ok: true });
}
