"use client";

// Página privada "Mi cuenta": datos de la cuenta de WorkOS, EPS, calendario y cerrar sesión.

import Link from "next/link";
import { useState } from "react";
import { Logo, s } from "./ui";
import PerfilForm from "./PerfilForm";
import { guardarDatosPerfil, useDatosPerfil } from "@/lib/perfil";
import { cerrarSesion } from "@/app/actions";

type Props = { userId: string; nombre: string; correo: string };

export default function MiCuenta({ userId, nombre, correo }: Props) {
  const datos = useDatosPerfil(userId);
  const [guardado, setGuardado] = useState(false);

  return (
    <div className={s.page}>
      <div className={s.phone}>
        <div className={s.account}>
          <Link className={s.back} href="/">
            ← Volver al chat
          </Link>
          <div className={s.regHead}>
            <Logo size={56} />
            <h1>Mi cuenta</h1>
            <p>Solo tú ves esta página.</p>
          </div>

          <div className={s.accountRow}>
            <span>Nombre</span>
            <span>{nombre}</span>
          </div>
          <div className={s.accountRow}>
            <span>Correo</span>
            <span>{correo}</span>
          </div>

          {datos !== undefined && (
            <PerfilForm
              key={datos ? `${datos.eps}-${datos.cal}` : "nuevo"}
              inicial={datos}
              textoBoton="Guardar cambios"
              alGuardar={(d) => {
                guardarDatosPerfil(userId, d);
                setGuardado(true);
              }}
            />
          )}
          {guardado && (
            <p className={s.note} role="status">
              ✓ Cambios guardados
            </p>
          )}

          <form action={cerrarSesion}>
            <button type="submit" className={s.secondary} style={{ width: "100%" }}>
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
      <p className={s.footer}>© 2026 Sports.AI · Hecho en NEXT</p>
    </div>
  );
}
