import { eq } from "drizzle-orm";
import { citizenRequests } from "../../../../db/schema";
import {
  authenticatedCitizen,
  IMPERIAL_ADMIN_CITIZEN_ID,
  json,
} from "../../../../lib/citizen-api";

export const dynamic = "force-dynamic";

const allowedStatuses = ["recebido", "em_andamento", "concluido", "indeferido"] as const;

export async function PATCH(request: Request) {
  const access = await authenticatedCitizen(IMPERIAL_ADMIN_CITIZEN_ID);
  if (access.kind === "unauthenticated") {
    return json({ error: "Entre com a conta imperial para gerenciar solicitações." }, 401);
  }
  if (access.kind !== "registered") {
    return json({ error: "Esta ação é exclusiva da conta do Imperador." }, 403);
  }

  let body: { id?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Não foi possível ler a atualização." }, 400);
  }

  if (typeof body.id !== "string" || body.id.length > 64) {
    return json({ error: "Informe um protocolo válido." }, 400);
  }
  if (
    typeof body.status !== "string" ||
    !allowedStatuses.includes(body.status as (typeof allowedStatuses)[number])
  ) {
    return json({ error: "Selecione uma situação válida." }, 400);
  }

  const [existing] = await access.db
    .select({ id: citizenRequests.id })
    .from(citizenRequests)
    .where(eq(citizenRequests.id, body.id))
    .limit(1);
  if (!existing) return json({ error: "Solicitação não encontrada." }, 404);

  await access.db
    .update(citizenRequests)
    .set({ status: body.status })
    .where(eq(citizenRequests.id, body.id));

  return json({ updated: true, id: body.id, status: body.status });
}
