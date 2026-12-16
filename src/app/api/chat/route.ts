// Back del chat: recibe el mensaje del deportista y devuelve la respuesta de Sports.AI.
// Las pestañas guiadas (rutina, calzado, citas…) las responde el cerebro escrito a mano;
// las preguntas libres, la IA de OpenRouter. Si la IA falla, queda la respuesta del cerebro.
import { reply } from "@/lib/brain";
import { iaDisponible, responderConIA, type Turno } from "@/lib/ia";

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

/** Últimos mensajes del chat, para que la IA entienda la conversación. */
function leerHistorial(v: unknown): Turno[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(-10)
    .filter(esObjeto)
    .map((m) => ({ role: m.role === "bot" ? ("assistant" as const) : ("user" as const), content: texto(m.text, 1500) }))
    .filter((m) => m.content);
}

// La IA gratis a veces tarda: le damos hasta 40 segundos antes de cortar.
export const maxDuration = 40;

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

  const perfil = leerPerfil(body.profile);
  const respuesta = reply({
    text: mensaje,
    mode: typeof body.mode === "string" ? body.mode : null,
    stage: typeof body.stage === "string" ? body.stage : null,
    ctx: esObjeto(body.ctx) ? body.ctx : {},
    profile: perfil,
  });

  if (respuesta.libre && iaDisponible()) {
    const ctx = respuesta.ctx as { sportLabel?: unknown; pos?: unknown };
    const textoIA = await responderConIA([...leerHistorial(body.historial), { role: "user", content: mensaje }], {
      deporte: typeof ctx.sportLabel === "string" ? ctx.sportLabel : undefined,
      posicion: typeof ctx.pos === "string" ? ctx.pos : undefined,
      tieneEps: Boolean(perfil?.eps),
      tieneCalendario: perfil?.cal === true,
    });
    if (textoIA) {
      // La IA respondió: no queda ningún flujo guiado a medias.
      return Response.json({ ...respuesta, msg: { ...respuesta.msg, text: textoIA, ia: true }, mode: null, stage: null, chips: [] });
    }
  }

  return Response.json(respuesta);
}
