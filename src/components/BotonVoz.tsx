"use client";

// Capa 5: botón de micrófono en la barra de escribir para hablar con Max (agente de voz de ElevenLabs).
// El id del agente es público (NEXT_PUBLIC_): no es una clave secreta.
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { useState } from "react";
import { s } from "./ui";
import { medir } from "@/lib/metricas";

const AGENTE = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;

function Microfono() {
  const { status, isSpeaking, startSession, endSession } = useConversation();
  const [aviso, setAviso] = useState("");
  const activo = status === "connected" || status === "connecting";

  function tocar() {
    if (activo) {
      endSession();
      return;
    }
    setAviso("");
    medir("voz_iniciada", {});
    startSession({
      onError: () => setAviso("No pude conectar con Max. Revisa el permiso del micrófono e intenta otra vez."),
    });
  }

  const estado =
    status === "connecting" ? "Conectando con Max…" : status === "connected" ? (isSpeaking ? "Max está hablando…" : "Max te escucha… habla") : "";

  return (
    <div className={s.vozCaja}>
      {(estado || aviso) && (
        <p className={aviso ? `${s.vozEstado} ${s.vozError}` : s.vozEstado} role="status">
          {aviso || `${estado} · toca otra vez para terminar`}
        </p>
      )}
      <button
        type="button"
        className={`${s.attach} ${activo ? s.vozActivo : ""} ${isSpeaking ? s.vozHablando : ""}`}
        onClick={tocar}
        aria-label={activo ? "Terminar conversación con Max" : "Hablar con Max"}
        title={activo ? "Terminar conversación con Max" : "Hablar con Max"}
      >
        {activo ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function BotonVoz() {
  if (!AGENTE) return null;
  return (
    <ConversationProvider agentId={AGENTE}>
      <Microfono />
    </ConversationProvider>
  );
}
