// Back del chat: recibe el mensaje del deportista y devuelve la respuesta de Sports.AI.
import { reply } from "@/lib/brain";

type Perfil = { name: string; email: string; eps: string; cal: boolean };

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function leerPerfil(v: unknown): Perfil | null {
  if (!esObjeto(v)) return null;
  return {
    name: texto(v.name, 60),
    email: texto(v.email, 120),
    eps: texto(v.eps, 40),
    cal: v.cal === true,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Mensaje inválido" }, { status: 400 });
  }
  if (!esObjeto(body)) {
    return Response.json({ error: "Mensaje inválido" }, { status: 400 });
  }

  const mensaje = texto(body.text, 500).trim();
  if (!mensaje) {
    return Response.json({ error: "Escribe un mensaje" }, { status: 400 });
  }

  const respuesta = reply({
    text: mensaje,
    mode: typeof body.mode === "string" ? body.mode : null,
    stage: typeof body.stage === "string" ? body.stage : null,
    ctx: esObjeto(body.ctx) ? body.ctx : {},
    profile: leerPerfil(body.profile),
  });

  return Response.json(respuesta);
}
