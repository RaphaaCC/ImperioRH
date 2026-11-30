import { desc, eq } from "drizzle-orm";
import { getChatGPTUser } from "../app/chatgpt-auth";
import { getDb } from "../db";
import { citizenRequests, citizens } from "../db/schema";

export const serviceCatalog = {
  identidade: "Identidade imperial",
  empresas: "Registro de empresas",
  educacao: "Educação pública",
  saude: "Saúde e bem-estar",
  mobilidade: "Mobilidade imperial",
  cultura: "Cultura e patrimônio",
  cidadania: "Residência e cidadania",
  pesquisa: "Pesquisa e inovação",
} as const;

// This citizen account is the Emperor's administrative identity. Authorization
// still requires the matching Sites-authenticated account on every request.
export const IMPERIAL_ADMIN_CITIZEN_ID = "RPH-81484511-8";

export type ServiceCode = keyof typeof serviceCatalog;

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export async function authenticatedCitizen(citizenId?: string) {
  const user = await getChatGPTUser();
  if (!user) return { kind: "unauthenticated" as const };

  const db = getDb();
  const [citizen] = await db
    .select()
    .from(citizens)
    .where(eq(citizens.platformUserId, user.userId))
    .limit(1);

  if (!citizen) {
    return {
      kind: "unregistered" as const,
      user: { displayName: user.fullName ?? "" },
    };
  }
  if (citizenId && !validCitizenId(citizenId)) return { kind: "invalid_id" as const };
  if (citizenId && citizenId !== citizen.citizenId) return { kind: "wrong_id" as const };

  return { kind: "registered" as const, user, citizen, db };
}

export function validCitizenId(value: string): boolean {
  const match = /^RPH-(\d{8})-(\d)$/.exec(value);
  if (!match) return false;
  const sum = [...match[1]]
    .reverse()
    .reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === Number(match[2]);
}

export function generateCitizenId(): string {
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  const digits = String(random[0] % 100_000_000).padStart(8, "0");
  const sum = [...digits]
    .reverse()
    .reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 1 : 3), 0);
  const checkDigit = (10 - (sum % 10)) % 10;
  return `RPH-${digits}-${checkDigit}`;
}

export async function listCitizenRequests(platformUserId: string) {
  return getDb()
    .select({
      id: citizenRequests.id,
      serviceCode: citizenRequests.serviceCode,
      serviceName: citizenRequests.serviceName,
      details: citizenRequests.details,
      status: citizenRequests.status,
      createdAt: citizenRequests.createdAt,
    })
    .from(citizenRequests)
    .where(eq(citizenRequests.platformUserId, platformUserId))
    .orderBy(desc(citizenRequests.createdAt));
}
