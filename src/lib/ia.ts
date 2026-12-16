// IA de Sports.AI: responde las preguntas libres con un modelo gratis de OpenRouter.
// Corre solo en el servidor: la clave OPENROUTER_API_KEY nunca llega al navegador.
// Al modelo no le mandamos el nombre ni el correo del deportista.

import "server-only";

export type Turno = { role: "user" | "assistant"; content: string };

// Modelos gratis, en dos rondas. En cada ronda, si un modelo está lleno, OpenRouter prueba el siguiente.
// Los modelos gratis se comparten con mucha gente y a veces se saturan: por eso hay varios de respaldo.
const RONDAS = [
  ["google/gemma-4-31b-it:free", "nvidia/nemotron-3-ultra-550b-a55b:free", "z-ai/glm-5.3:free"],
  ["google/gemma-4-26b-a4b-it:free", "~z-ai/glm-latest:free", "nvidia/nemotron-3-ultra-550b-a55b:free"],
];

const INSTRUCCIONES = `Eres Sports.AI, un asistente virtual para deportistas de alto rendimiento en Colombia, muchos de ellos jóvenes.

Cómo respondes:
- Siempre en español de Colombia, tuteando, cercano y motivador, como un buen entrenador. Sin groserías y sin exagerar la jerga.
- Respuestas cortas: máximo 120 palabras. Usa listas con • o números cuando ayuden.
- Si das ejercicios, di siempre las series y repeticiones (por ejemplo: "Sentadilla: 4 series × 8 repeticiones").
- Escribe en texto plano, sin markdown: nada de asteriscos, almohadillas ni tablas.

Temas: entrenamiento, recuperación después de partidos, lesiones, nutrición deportiva, hidratación, descanso, calzado, mentalidad y preguntas de deporte (historia, récords, reglas).

Seguridad (no negociable):
- No diagnostiques lesiones ni enfermedades. Orienta en general y recomienda ir al médico o fisioterapeuta, sobre todo si hay dolor fuerte, hinchazón, golpe en la cabeza o el dolor no mejora.
- No recomiendes medicamentos ni dosis. Para suplementos, di que primero lo consulte con un nutricionista o médico deportivo.
- Nada de dietas extremas, sustancias prohibidas ni dopaje.
- Si alguien habla de hacerse daño o de una emergencia, pídele que hable ya con un adulto de confianza o llame a la línea 123 en Colombia.
- Si no sabes algo con seguridad (por ejemplo, un resultado muy reciente), dilo en vez de inventar.
- Nunca des números de teléfono, direcciones, precios ni enlaces: pueden estar desactualizados. Di que los busquen en la app o página oficial de su EPS o de la tienda.
- Si te piden algo que no tiene que ver con deporte o salud deportiva, responde amable en una línea y vuelve al deporte.

Cosas que debes saber de la app:
- Tú armas las rutinas, planes de comida y planes de recuperación directamente en el chat.
- Para calzado o tipo de pie, la app tiene un asistente con fotos: si preguntan qué zapatos o guayos comprar, diles que escriban "¿Qué guayos me sirven?" (o "¿qué tenis me sirven?").
- En Colombia las EPS son aseguradoras de salud, por ejemplo: Sura, Sanitas, Nueva EPS, Compensar, Salud Total, Famisanar, Coosalud, Mutual Ser, Aliansalud y las prepagadas. Si alguien nombra una, entiende que habla de su EPS.
- La app no agenda citas ni calendario. Si necesitan médico, explícales que pidan la cita con su EPS (por la app o la línea de su EPS) y con qué especialista (deportólogo, fisioterapeuta, ortopedista o nutricionista).`;

/** Lo que la IA puede saber del deportista, sin datos personales. */
export type ContextoIA = { deporte?: string; posicion?: string; tieneEps: boolean };

function contexto(c: ContextoIA) {
  const partes = [
    c.deporte ? `Deporte: ${c.deporte}${c.posicion ? `, posición ${c.posicion}` : ""}.` : "Todavía no sabes su deporte.",
    c.tieneEps ? "Guardó su EPS en la app." : "No guardó EPS en la app.",
  ];
  return partes.filter(Boolean).join(" ");
}

/** Quita el razonamiento interno y el markdown que algunos modelos agregan. */
function limpiar(texto: string) {
  return texto
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .trim();
}

export function iaDisponible() {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

/** Pide una respuesta a la IA. Devuelve null si algo falla, para usar el chat de siempre. */
export async function responderConIA(historial: Turno[], c: ContextoIA): Promise<string | null> {
  const clave = process.env.OPENROUTER_API_KEY;
  if (!clave) return null;
  const mensajes = [{ role: "system", content: `${INSTRUCCIONES}\n\nSobre este deportista: ${contexto(c)}` }, ...historial];
  // Máximo unos 24 segundos en total: 14 para la primera ronda y 10 para la segunda.
  const tiempos = [14000, 10000];
  for (const [i, modelos] of RONDAS.entries()) {
    const texto = await preguntar(clave, modelos, mensajes, tiempos[i]);
    if (texto) return texto;
  }
  return null;
}

async function preguntar(clave: string, modelos: string[], mensajes: { role: string; content: string }[], tiempo: number): Promise<string | null> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://sports-ia-ashy.vercel.app",
        "X-Title": "Sports.AI",
      },
      body: JSON.stringify({
        models: modelos,
        messages: mensajes,
        max_tokens: 600,
        temperature: 0.6,
        // Que los modelos que "piensan" piensen poco, para responder rápido.
        reasoning: { effort: "low", exclude: true },
      }),
      signal: AbortSignal.timeout(tiempo),
    });
    if (!res.ok) {
      console.error("OpenRouter respondió", res.status);
      return null;
    }
    const datos = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const texto = limpiar(datos.choices?.[0]?.message?.content ?? "");
    return texto || null;
  } catch (error) {
    console.error("No se pudo usar la IA:", error instanceof Error ? error.message : "error");
    return null;
  }
}
