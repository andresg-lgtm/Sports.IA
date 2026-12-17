"use client";

// Eventos propios de Sports.AI en PostHog. Solo datos de uso, nunca textos ni datos personales.
import posthog from "posthog-js";

type Eventos = {
  pregunta_enviada: { origen: "escrita" | "sugerencia" | "chip"; tema: string };
  pestana_tocada: { tema: string };
  video_analizado: { duracion_seg: number; exito: boolean };
  chat_borrado: Record<string, never>;
  voz_iniciada: Record<string, never>;
};

export function medir<E extends keyof Eventos>(evento: E, datos: Eventos[E]) {
  try {
    if (posthog.__loaded) posthog.capture(evento, datos);
  } catch {
    // Las métricas nunca deben romper la app.
  }
}
