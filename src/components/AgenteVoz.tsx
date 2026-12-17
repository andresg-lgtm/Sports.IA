// Capa 5: asesor de voz de ElevenLabs. Jarvis aparece como un botón abajo a la izquierda.
// El id del agente es público (NEXT_PUBLIC_): no es una clave secreta.
import Script from "next/script";
import { createElement } from "react";

export default function AgenteVoz() {
  const agente = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;
  if (!agente) return null;
  return (
    <>
      {createElement("elevenlabs-convai", { "agent-id": agente })}
      <Script src="https://unpkg.com/@elevenlabs/convai-widget-embed" strategy="lazyOnload" />
    </>
  );
}
