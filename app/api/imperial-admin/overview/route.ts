import { desc, eq } from "drizzle-orm";
import { citizenRequests, citizens } from "../../../../db/schema";
import {
  authenticatedCitizen,
  IMPERIAL_ADMIN_CITIZEN_ID,
  json,
} from "../../../../lib/citizen-api";

export const dynamic = "force-dynamic";

export async function GET() {
  const access = await authenticatedCitizen(IMPERIAL_ADMIN_CITIZEN_ID);
  if (access.kind === "unauthenticated") {
    return json({ error: "Entre com a conta imperial para acessar a administração." }, 401);
  }
  if (access.kind !== "registered") {
    return json({ error: "Esta área é exclusiva da conta do Imperador." }, 403);
  }

  const [citizenRows, requestRows] = await Promise.all([
    access.db
      .select({
        citizenId: citizens.citizenId,
        displayName: citizens.displayName,
        createdAt: citizens.createdAt,
      })
      .from(citizens)
      .orderBy(desc(citizens.createdAt)),
    access.db
      .select({
        id: citizenRequests.id,
        citizenId: citizenRequests.citizenId,
        displayName: citizens.displayName,
        serviceCode: citizenRequests.serviceCode,
        serviceName: citizenRequests.serviceName,
        details: citizenRequests.details,
        status: citizenRequests.status,
        createdAt: citizenRequests.createdAt,
      })
      .from(citizenRequests)
      .leftJoin(citizens, eq(citizenRequests.platformUserId, citizens.platformUserId))
      .orderBy(desc(citizenRequests.createdAt)),
  ]);

  return json({ citizens: citizenRows, requests: requestRows });
}
