"use client";

// Datos del deportista que no vienen de WorkOS (EPS y Google Calendar).
// Se guardan en el navegador, uno por cuenta, hasta que la Capa 3 los lleve a una base de datos.

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type DatosPerfil = { eps: string; cal: boolean };

const EVENTO = "sportsai-perfil";
const clave = (userId: string) => `sportsai.perfil.${userId}`;

function suscribir(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

/** undefined = todavía cargando; null = la cuenta aún no completó su perfil. La EPS es opcional ("" = sin EPS). */
export function useDatosPerfil(userId: string | null): DatosPerfil | null | undefined {
  const leer = useCallback(() => {
    if (!userId) return null;
    try {
      return localStorage.getItem(clave(userId));
    } catch {
      return null;
    }
  }, [userId]);
  const texto = useSyncExternalStore<string | null | undefined>(suscribir, leer, () => undefined);
  return useMemo(() => {
    if (texto === undefined) return undefined;
    if (!texto) return null;
    try {
      const d = JSON.parse(texto) as Partial<DatosPerfil>;
      return typeof d.eps === "string" ? { eps: d.eps, cal: d.cal === true } : null;
    } catch {
      return null;
    }
  }, [texto]);
}

export function guardarDatosPerfil(userId: string, datos: DatosPerfil) {
  try {
    localStorage.setItem(clave(userId), JSON.stringify(datos));
  } catch {
    // Sin almacenamiento disponible no se puede recordar.
  }
  window.dispatchEvent(new Event(EVENTO));
}
