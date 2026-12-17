// Análisis de video: recibe las fotos que el navegador sacó del clip y la descripción del deportista,
// y devuelve el análisis de la IA. El video no llega aquí ni se guarda en ningún lado.
import { analizarPartidoConIA, iaDisponible } from "@/lib/ia";

const MAX_FOTOS = 16;
const MAX_FOTO = 400_000; // caracteres por foto (unos 300 KB)

// La IA con imágenes tarda más que el chat.
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const descripcion = typeof b.descripcion === "string" ? b.descripcion.trim().slice(0, 300) : "";
  const duracion = typeof b.duracion === "number" && Number.isFinite(b.duracion) ? Math.max(0, Math.min(b.duracion, 3600)) : 0;
  const fotos = Array.isArray(b.fotos)
    ? b.fotos.filter((f): f is string => typeof f === "string" && f.startsWith("data:image/jpeg;base64,") && f.length <= MAX_FOTO).slice(0, MAX_FOTOS)
    : [];

  if (!descripcion) return Response.json({ error: "Cuéntame quién eres en el video." }, { status: 400 });
  if (fotos.length < 3) return Response.json({ error: "No pude sacar fotos del video." }, { status: 400 });
  if (!iaDisponible()) return Response.json({ error: "La IA no está disponible." }, { status: 503 });

  const texto = await analizarPartidoConIA(fotos, descripcion, duracion);
  if (!texto) {
    return Response.json({ text: "Uy, la IA está atendiendo a mucha gente y no alcanzó a ver tu video. Inténtalo otra vez en un minuto." });
  }
  return Response.json({ text: texto });
}
