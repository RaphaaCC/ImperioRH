import { getChatGPTUser } from "../../../../app/chatgpt-auth";
import { citizenRequests } from "../../../../db/schema";
import {
  authenticatedCitizen,
  json,
  listCitizenRequests,
  serviceCatalog,
  type ServiceCode,
} from "../../../../lib/citizen-api";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await authenticatedCitizen();
  if (result.kind === "unauthenticated") return json({ error: "Entre para consultar suas solicitações." }, 401);
  if (result.kind === "unregistered") return json({ error: "Crie seu cadastro de cidadão antes de consultar solicitações." }, 404);
  if (result.kind === "invalid_id") return json({ error: "ID Imperial inválido." }, 400);
  if (result.kind === "wrong_id") return json({ error: "O ID Imperial não corresponde a esta conta." }, 403);

  const requests = await listCitizenRequests(result.user.userId);
  return json({ requests });
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return json({ error: "Entre para enviar uma solicitação." }, 401);

  let body: { citizenId?: unknown; serviceCode?: unknown; details?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Não foi possível ler os dados da solicitação." }, 400);
  }

  if (typeof body.citizenId !== "string") return json({ error: "Informe seu ID Imperial." }, 400);
  const citizen = await authenticatedCitizen(body.citizenId.trim().toUpperCase());
  if (citizen.kind === "unregistered") return json({ error: "Crie seu cadastro de cidadão antes de solicitar um serviço." }, 404);
  if (citizen.kind === "invalid_id") return json({ error: "ID Imperial inválido." }, 400);
  if (citizen.kind === "wrong_id") return json({ error: "O ID Imperial não corresponde a esta conta." }, 403);
  if (citizen.kind !== "registered") return json({ error: "Entre para enviar uma solicitação." }, 401);

  const serviceCode = body.serviceCode;
  if (
    typeof serviceCode !== "string" ||
    !Object.prototype.hasOwnProperty.call(serviceCatalog, serviceCode)
  ) {
    return json({ error: "Selecione um serviço válido." }, 400);
  }
  const details = typeof body.details === "string" ? body.details.trim() : "";
  if (details.length < 10 || details.length > 3000) {
    return json({ error: "A descrição deve ter entre 10 e 3.000 caracteres." }, 400);
  }

  const id = crypto.randomUUID();
  const service = serviceCatalog[serviceCode as ServiceCode];
  try {
    await citizen.db.insert(citizenRequests).values({
      id,
      platformUserId: citizen.user.userId,
      citizenId: citizen.citizen.citizenId,
      serviceCode,
      serviceName: service,
      details,
      status: "recebido",
      createdAt: Date.now(),
    });
  } catch (error) {
    console.error("Citizen service request could not be saved.", error);
    return json({ error: "Não foi possível registrar a solicitação. Tente novamente." }, 503);
  }

  return json({ id, serviceName: service, status: "recebido" }, 201);
}
