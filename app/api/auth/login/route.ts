import { eq } from "drizzle-orm";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "../../../../db";
import { citizens } from "../../../../db/schema";
import { createSessionToken } from "../../../chatgpt-auth";
import { json, validCitizenId } from "../../../../lib/citizen-api";

export const runtime = "nodejs";
export async function POST(request: Request) {
  let body: { citizenId?: unknown; password?: unknown };
  try { body = await request.json(); } catch { return json({ error: "Dados de login inválidos." }, 400); }
  const citizenId = typeof body.citizenId === "string" ? body.citizenId.trim().toUpperCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!validCitizenId(citizenId) || password.length < 1 || password.length > 200) return json({ error: "ID Imperial ou senha incorretos." }, 401);
  const [citizen] = await getDb().select().from(citizens).where(eq(citizens.citizenId, citizenId)).limit(1);
  if (!citizen) return json({ error: "ID Imperial ou senha incorretos." }, 401);
  const [salt, expected] = citizen.passwordHash.split(":");
  const actual = scryptSync(password, salt, 64);
  if (!expected || !timingSafeEqual(actual, Buffer.from(expected, "hex"))) return json({ error: "ID Imperial ou senha incorretos." }, 401);
  const response = NextResponse.json({ authenticated: true, citizen: { citizenId, displayName: citizen.displayName, createdAt: citizen.createdAt } });
  response.cookies.set("raphaa_session", createSessionToken({ userId: citizen.platformUserId, displayName: citizen.displayName, email: `${citizen.citizenId}@citizen.raphaa`, fullName: citizen.displayName }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
  return response;
}
