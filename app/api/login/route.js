import { NextResponse } from "next/server";
import { clean, createSession, ensureSchema, getPool, publicUser, verifyPassword } from "../../../lib/auth";

export async function POST(request) {
  await ensureSchema();

  const body = await request.json();
  const email = clean(body.email).toLowerCase();
  const password = String(body.password || "");
  const result = await getPool().query("select id, name, email, password_hash, salt from users where email = $1", [
    email,
  ]);
  const user = result.rows[0];

  if (!user || !verifyPassword(password, user.salt, user.password_hash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await createSession(user.id);
  return NextResponse.json({ user: publicUser(user) });
}
