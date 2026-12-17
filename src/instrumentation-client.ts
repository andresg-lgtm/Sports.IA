// Métricas con PostHog (Capa 4): cuenta visitas, clics y los eventos propios de Sports.AI.
// Privacidad: no se graban sesiones ni se manda el nombre, el correo ni lo que escribe el deportista.
import posthog from "posthog-js";

const clave = process.env.NEXT_PUBLIC_POSTHOG_KEY;

if (clave) {
  try {
    posthog.init(clave, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      capture_pageview: "history_change",
      person_profiles: "identified_only",
      disable_session_recording: true,
      enable_recording_console_log: false,
    });
  } catch {
    // Si PostHog falla, la app sigue funcionando igual.
  }
}
