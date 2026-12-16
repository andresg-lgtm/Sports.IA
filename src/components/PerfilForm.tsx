"use client";

// Formulario del perfil (Google Calendar). Se usa al entrar por primera vez y en "Mi cuenta".

import { useState } from "react";
import { s } from "./ui";
import type { DatosPerfil } from "@/lib/perfil";

type Props = {
  inicial: DatosPerfil | null;
  textoBoton: string;
  alGuardar: (datos: DatosPerfil) => void;
};

export default function PerfilForm({ inicial, textoBoton, alGuardar }: Props) {
  const [cal, setCal] = useState(inicial?.cal ?? false);

  return (
    <>
      <div className={s.calCard}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3FD0FF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        <div className={s.calText}>
          <div className={s.calTitle}>Google Calendar</div>
          <div className={s.calHint}>{cal ? "Conectado. Pronto podrás guardar ahí tus rutinas." : "Opcional. Pronto podrás guardar ahí tus rutinas."}</div>
        </div>
        <button type="button" className={`${s.gc} ${cal ? s.gcOn : ""}`} aria-pressed={cal} onClick={() => setCal(!cal)}>
          {cal ? "Conectado ✓" : "Conectar"}
        </button>
      </div>

      <button type="button" className={s.cta} onClick={() => alGuardar({ cal })}>
        {textoBoton}
      </button>
    </>
  );
}
