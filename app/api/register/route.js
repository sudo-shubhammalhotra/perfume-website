import crypto from "crypto";
import { NextResponse } from "next/server";
import { clean, createSession, ensureSchema, getPool, hashPassword, publicUser } from "../../../lib/auth";

export async function POST(request) {
  await ensureSchema();

  const body = await request.json();
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const password = String(body.password || "");

  if (!name || !email || password.length < 8) {
    return NextResponse.json(
      { error: "Enter a name, email, and password with at least 8 characters." },
      { status: 400 },
    );
  }

  const existing = await getPool().query("select id from users where email = $1", [email]);
  if (existing.rowCount) {
    return NextResponse.json({ error: "An account already exists for this email." }, { status: 409 });
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);
  const id = crypto.randomUUID();

  await getPool().query("insert into users (id, name, email, password_hash, salt) values ($1, $2, $3, $4, $5)", [
    id,
    name,
    email,
    passwordHash,
    salt,
  ]);

  await createSession(id);
  return NextResponse.json({ user: publicUser({ id, name, email }) }, { status: 201 });
}
