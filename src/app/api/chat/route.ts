// Back del chat: recibe el mensaje del deportista y devuelve la respuesta de Sports.AI.
// Casi todo lo responde la IA de OpenRouter. Solo el flujo del pie y el calzado (con fotos) lo responde
// el cerebro escrito a mano. Si la IA falla, se muestra un aviso para intentar de nuevo.
import { reply } from "@/lib/brain";
import { iaDisponible, responderConIA, type Turno } from "@/lib/ia";
import { esPreguntaDeNutricion, fotosDeComidas } from "@/lib/nutricion";

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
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

  const respuesta = reply({
    text: mensaje,
    mode: typeof body.mode === "string" ? body.mode : null,
    stage: typeof body.stage === "string" ? body.stage : null,
    ctx: esObjeto(body.ctx) ? body.ctx : {},
  });

  if (respuesta.libre && iaDisponible()) {
    const ctx = respuesta.ctx as { sportLabel?: unknown; pos?: unknown };
    const textoIA = await responderConIA([...leerHistorial(body.historial), { role: "user", content: mensaje }], {
      deporte: typeof ctx.sportLabel === "string" ? ctx.sportLabel : undefined,
      posicion: typeof ctx.pos === "string" ? ctx.pos : undefined,
    });
    if (textoIA) {
      // La IA respondió: no queda ningún flujo guiado a medias.
      // Nutrición: fotos de las comidas que la IA mencionó (hasta 4).
      const deNutricion = body.tema === "nutricion" || esPreguntaDeNutricion(mensaje);
      const galeria = deNutricion ? fotosDeComidas(textoIA) : [];
      return Response.json({ ...respuesta, msg: { ...respuesta.msg, text: textoIA, ia: true, galeria }, mode: null, stage: null, chips: [] });
    }
  }

  return Response.json(respuesta);
}
