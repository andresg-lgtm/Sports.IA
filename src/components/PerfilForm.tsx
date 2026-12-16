"use client";

// Formulario de EPS y Google Calendar. Se usa al entrar por primera vez y en "Mi cuenta".

import { useState } from "react";
import { EPS, s } from "./ui";
import type { DatosPerfil } from "@/lib/perfil";

type Props = {
  inicial: DatosPerfil | null;
  textoBoton: string;
  alGuardar: (datos: DatosPerfil) => void;
};

export default function PerfilForm({ inicial, textoBoton, alGuardar }: Props) {
  const [eps, setEps] = useState(inicial?.eps ?? "");
  const [cal, setCal] = useState(inicial?.cal ?? false);

  return (
    <>
      <div className={s.field}>
        <span className={s.label} id="eps-label">
          Tu EPS o seguro médico <span className={s.optional}>(opcional)</span>
        </span>
        <p className={s.hint}>Con tu EPS te busco citas médicas. Si no la pones, la pestaña de citas no aparece.</p>
        <div className={s.epsGrid} role="radiogroup" aria-labelledby="eps-label">
          {EPS.map((e) => (
            <button key={e} type="button" role="radio" aria-checked={eps === e} className={`${s.eps} ${eps === e ? s.epsOn : ""}`} onClick={() => setEps(eps === e ? "" : e)}>
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className={s.calCard}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3FD0FF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        <div className={s.calText}>
          <div className={s.calTitle}>Google Calendar</div>
          <div className={s.calHint}>{cal ? "Listo: aquí guardo tus rutinas, citas y recordatorios." : "Opcional. Guardo tus rutinas, citas y recordatorios."}</div>
        </div>
        <button type="button" className={`${s.gc} ${cal ? s.gcOn : ""}`} aria-pressed={cal} onClick={() => setCal(!cal)}>
          {cal ? "Conectado ✓" : "Conectar"}
        </button>
      </div>

      <button type="button" className={s.cta} onClick={() => alGuardar({ eps, cal })}>
        {textoBoton}
      </button>
    </>
  );
}
