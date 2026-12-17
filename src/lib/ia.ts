// IA de Sports.AI: responde las preguntas libres con un modelo gratis de OpenRouter.
// Corre solo en el servidor: la clave OPENROUTER_API_KEY nunca llega al navegador.
// Al modelo no le mandamos el nombre ni el correo del deportista.

import "server-only";

export type Turno = { role: "user" | "assistant"; content: string };

// Modelos gratis, en dos rondas. En cada ronda, si un modelo está lleno, OpenRouter prueba el siguiente.
// Los modelos gratis se comparten con mucha gente y a veces se saturan: por eso hay varios de respaldo.
const RONDAS = [
  ["google/gemma-4-31b-it:free", "nvidia/nemotron-3.5-super-vl:free", "z-ai/glm-5.3:free"],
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
- Si no sabes algo con seguridad, dilo en vez de inventar. Pero si sabes un dato aunque sea de hace un tiempo, dalo diciendo de cuándo es.
- Nunca des números de teléfono, direcciones, precios ni enlaces: pueden estar desactualizados. Di que los busquen en la app o página oficial de su EPS o de la tienda.
- Si te piden algo que no tiene que ver con deporte o salud deportiva, responde amable en una línea y vuelve al deporte.

Cosas que debes saber de la app:
- Tú armas las rutinas, planes de comida y planes de recuperación directamente en el chat.
- Para calzado o tipo de pie, la app tiene un asistente con fotos: si preguntan qué zapatos o guayos comprar, diles que escriban "¿Qué guayos me sirven?" (o "¿qué tenis me sirven?").
- En Colombia las EPS son aseguradoras de salud, por ejemplo: Sura, Sanitas, Nueva EPS, Compensar, Salud Total, Famisanar, Coosalud, Mutual Ser, Aliansalud y las prepagadas. Si alguien nombra una, entiende que habla de su EPS.
- La app no agenda citas ni calendario. Si necesitan médico, explícales que pidan la cita con su EPS (por la app o la línea de su EPS) y con qué especialista (deportólogo, fisioterapeuta, ortopedista o nutricionista).`;

// Datos confirmados para que la IA no invente campeones recientes. Agrega aquí los nuevos cuando pasen.
const DATOS_RECIENTES = `Campeones confirmados (usa estos datos tal cual):
• Mundial 2026 (Estados Unidos, México y Canadá): España (ganó 1-0 a Argentina en la final, en tiempo extra, el 19 de julio de 2026). Es su segundo Mundial, después del de 2010.
• Copa Libertadores 2026: Palmeiras (ganó 1-0 a Estudiantes de La Plata en la final en Montevideo). Es su cuarta Libertadores.
• Copa Intercontinental de la FIFA 2026: PSG (ganó 2-0 a Mamelodi Sundowns en la final en Catar). Fue su segunda Intercontinental seguida.
• Copa Intercontinental de la FIFA 2025: PSG (le ganó a Flamengo por penales).
• Liga colombiana (Liga BetPlay 2026-II, diciembre de 2026): Independiente Santa Fe (perdió 2-0 la ida con Bucaramanga, ganó 3-1 la vuelta y fue campeón por penales). Es su estrella número 11.
• Superliga de Colombia 2026: Independiente Santa Fe (le ganó a Junior).
• Copa Libertadores 2025: Flamengo (ganó 1-0 a Palmeiras en la final en Lima).
• Copa Libertadores 2024: Botafogo (ganó 3-1 a Atlético Mineiro en la final en Buenos Aires).
• Copa América 2024: Argentina (ganó 1-0 a Colombia en la final, en tiempo extra).
• Champions League 2024-25: PSG (ganó 5-0 al Inter en la final).
• Mundial de Clubes 2025: Chelsea (ganó 3-0 al PSG en la final).
• Mundial 2022: Argentina (ganó a Francia por penales).
Para campeones o resultados de 2024 en adelante, usa SOLO esta lista. Si lo que preguntan no está aquí, di con honestidad que no tienes ese dato confirmado y que lo revisen en la página oficial. No adivines.`;

/** La fecha de hoy en Colombia, para que la IA sepa en qué día y año estamos. */
function hoy() {
  return new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

function fechaActual() {
  return `Hoy es ${hoy()}. Usa esta fecha cuando hablen de "hoy", "este año", edades, temporadas o torneos. Lo que aprendiste puede no incluir las últimas semanas o meses. Si preguntan por campeones, resultados, récords o noticias, SÍ responde con el dato más reciente que conozcas y di de qué año o temporada es (por ejemplo: "El último campeón que tengo registrado es X, en 2025"). Luego aclara en una línea que puede haber algo más nuevo y que lo confirmen en la página oficial. Nunca inventes un dato que no conoces.`;
}

/** Lo que la IA puede saber del deportista, sin datos personales. */
export type ContextoIA = { deporte?: string; posicion?: string };

function contexto(c: ContextoIA) {
  const partes = [
    c.deporte ? `Deporte: ${c.deporte}${c.posicion ? `, posición ${c.posicion}` : ""}.` : "Todavía no sabes su deporte.",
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
  const mensajes = [{ role: "system", content: `${INSTRUCCIONES}\n\n${fechaActual()}\n\n${DATOS_RECIENTES}\n\nSobre este deportista: ${contexto(c)}` }, ...historial];
  // Máximo unos 24 segundos en total: 14 para la primera ronda y 10 para la segunda.
  const tiempos = [14000, 10000];
  for (const [i, modelos] of RONDAS.entries()) {
    const texto = await preguntar(clave, modelos, mensajes, tiempos[i]);
    if (texto) return texto;
  }
  return null;
}

type Contenido = string | ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];

async function preguntar(clave: string, modelos: string[], mensajes: { role: string; content: Contenido }[], tiempo: number, maxTokens = 600, pensar = true): Promise<string | null> {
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
        max_tokens: maxTokens,
        temperature: 0.6,
        // Que los modelos que "piensan" piensen poco (o nada), para responder rápido.
        reasoning: pensar ? { effort: "low", exclude: true } : { enabled: false },
      }),
      signal: AbortSignal.timeout(tiempo),
    });
    if (!res.ok) {
      console.error("OpenRouter respondió", res.status);
      return null;
    }
    const datos = (await res.json()) as { choices?: { finish_reason?: string; message?: { content?: string | null } }[] };
    const texto = limpiar(datos.choices?.[0]?.message?.content ?? "");
    if (!texto) console.error("La IA respondió vacío:", datos.choices?.[0]?.finish_reason ?? "sin motivo");
    return texto || null;
  } catch (error) {
    console.error("No se pudo usar la IA:", error instanceof Error ? error.message : "error");
    return null;
  }
}

// ---------- Análisis de video de un partido ----------
// El navegador saca unas fotos del clip; aquí solo llegan esas fotos (el video no sale del dispositivo).
// Modelos gratis que entienden imágenes.
const RONDAS_VIDEO = [
  ["nvidia/nemotron-3.5-super-vl:free", "google/gemma-4-31b-it:free", "google/gemma-4-26b-a4b-it:free"],
  ["google/gemma-4-26b-a4b-it:free", "nvidia/nemotron-3.5-super-vl:free"],
];

const INSTRUCCIONES_VIDEO = `Eres Sports.AI, un entrenador deportivo que analiza el partido de un deportista joven en Colombia.
Recibes fotos tomadas en orden a lo largo de un clip de su partido (no es el video completo) y una descripción de quién es el deportista en las imágenes.

Cómo respondes:
- En español de Colombia, tuteando, cercano, honesto y motivador. Texto plano, sin markdown (nada de asteriscos ni almohadillas).
- Máximo 250 palabras, con estas secciones exactas, cada una con 2 a 4 puntos que empiecen con •:
Lo que hiciste bien:
Lo que puedes mejorar:
Qué hacer en el próximo partido:
Ejercicios para entrenarlo: (con series y repeticiones, por ejemplo "Conducción en zigzag: 4 series × 6 repeticiones")
- Basa todo en lo que se ve en las fotos: posición en la cancha, postura, distancia con rivales y compañeros, orientación del cuerpo, apoyos, ubicación sin balón.
- Si no logras encontrar al deportista o las fotos no se ven bien, dilo con sinceridad al inicio y da consejos generales para su posición. No inventes jugadas que no se vean.
- Recuerda que son fotos sueltas: no afirmes cosas que solo se sabrían viendo el movimiento (por ejemplo si un pase llegó), dilo como posibilidad.

Límites (no negociables):
- Habla solo del rendimiento deportivo. No comentes el cuerpo, la cara, el peso ni la apariencia de nadie.
- No intentes reconocer quiénes son las personas ni digas nombres. No describas a los otros jugadores más allá de su posición en el juego.
- No diagnostiques lesiones. Si parece que hubo un golpe o una caída fuerte, recomienda que lo revise un médico.`;

/** Analiza las fotos del partido. Devuelve null si ningún modelo respondió. */
export async function analizarPartidoConIA(fotos: string[], descripcion: string, duracionSeg: number): Promise<string | null> {
  const clave = process.env.OPENROUTER_API_KEY;
  if (!clave) return null;
  const min = Math.floor(duracionSeg / 60);
  const seg = Math.round(duracionSeg % 60);
  const contenido: Contenido = [
    {
      type: "text",
      text: `Quién soy en el video: ${descripcion}\nEl clip dura ${min} min ${seg} s y estas son ${fotos.length} fotos en orden, repartidas a lo largo del clip. Analiza mi partido.`,
    },
    ...fotos.map((url) => ({ type: "image_url" as const, image_url: { url } })),
  ];
  const mensajes = [
    { role: "system", content: INSTRUCCIONES_VIDEO as Contenido },
    { role: "user", content: contenido },
  ];
  const tiempos = [35000, 20000];
  for (const [i, modelos] of RONDAS_VIDEO.entries()) {
    // Sin "pensar": con muchas fotos, los modelos que piensan gastan todo en eso y no responden.
    const texto = await preguntar(clave, modelos, mensajes, tiempos[i], 900, false);
    if (texto) return texto;
  }
  return null;
}
