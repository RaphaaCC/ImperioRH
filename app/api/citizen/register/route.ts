import { scryptSync, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createSessionToken } from "../../../chatgpt-auth";
import { getDb } from "../../../../db";
import { citizens } from "../../../../db/schema";
import {
  generateCitizenId,
  json,
  validCitizenId,
} from "../../../../lib/citizen-api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { displayName?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Não foi possível ler os dados do cadastro." }, 400);
  }

  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < 10 || password.length > 200) return json({ error: "A senha deve ter entre 10 e 200 caracteres." }, 400);
  if (displayName.length < 2 || displayName.length > 100) {
    return json({ error: "Informe um nome de exibição entre 2 e 100 caracteres." }, 400);
  }

  const db = getDb();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const citizenId = generateCitizenId();
    if (!validCitizenId(citizenId)) {
      return json({ error: "O ID Imperial gerado não passou na validação." }, 500);
    }
    try {
      const salt = randomBytes(16).toString("hex");
      const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
      await db.insert(citizens).values({
        platformUserId: citizenId,
        citizenId,
        displayName,
        passwordHash,
        createdAt: Date.now(),
      });
      const response = NextResponse.json({ registered: true, citizenId, displayName, createdAt: Date.now() }, { status: 201 });
      response.cookies.set("raphaa_session", createSessionToken({ userId: citizenId, displayName, email: `${citizenId}@citizen.raphaa`, fullName: displayName }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
      return response;
    } catch (error) {
      if (attempt === 4) {
        console.error("Citizen registration could not be persisted.", error);
        return json({ error: "Não foi possível salvar o cadastro. Tente novamente." }, 503);
      }
    }
  }

  return json({ error: "Não foi possível concluir o cadastro." }, 503);
}
