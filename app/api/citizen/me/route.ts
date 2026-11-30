import {
  authenticatedCitizen,
  IMPERIAL_ADMIN_CITIZEN_ID,
  json,
} from "../../../../lib/citizen-api";

export const dynamic = "force-dynamic";

function responseFor(result: Awaited<ReturnType<typeof authenticatedCitizen>>, verified = false) {
  if (result.kind === "unauthenticated") return json({ error: "Entre para acessar os serviços do cidadão." }, 401);
  if (result.kind === "invalid_id") return json({ error: "O formato ou dígito de controle do ID Imperial é inválido." }, 400);
  if (result.kind === "wrong_id") return json({ error: "Este ID Imperial não corresponde à conta autenticada." }, 403);
  if (result.kind === "unregistered") return json({ registered: false, profile: result.user });

  return json({
    registered: true,
    verified,
    citizen: {
      citizenId: result.citizen.citizenId,
      displayName: result.citizen.displayName,
      createdAt: result.citizen.createdAt,
      isEmperor: result.citizen.citizenId === IMPERIAL_ADMIN_CITIZEN_ID,
    },
  });
}

export async function GET() {
  return responseFor(await authenticatedCitizen());
}

export async function POST(request: Request) {
  let body: { citizenId?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Envie o ID Imperial para validar o cadastro." }, 400);
  }
  if (typeof body.citizenId !== "string") {
    return json({ error: "Informe seu ID Imperial." }, 400);
  }
  return responseFor(await authenticatedCitizen(body.citizenId.trim().toUpperCase()), true);
}
