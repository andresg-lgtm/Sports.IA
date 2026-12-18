"use server";

// Guardar, listar, abrir y borrar los chats de quien inició sesión (Capa 3, Supabase).
// Siempre se filtra por el id de la sesión de WorkOS: cada usuario ve solo lo suyo.

import { withAuth } from "@workos-inc/authkit-nextjs";
import { supabaseServidor } from "@/lib/supabase";

export type ResumenChat = { id: string; titulo: string; actualizado: string };
type Enlace = { label: string; url: string };
type Foto = { src: string; alt: string; credito: string; fuente: string };
export type MensajeGuardado = { role: "user" | "bot"; text: string; links?: Enlace[]; img?: Foto | null; galeria?: Foto[] };

const ES_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_MENSAJES = 80;

async function usuarioId(): Promise<string | null> {
  const { user } = await withAuth();
  return user?.id ?? null;
}

function texto(v: unknown, max: number) {
  return typeof v === "string" ? v.slice(0, max) : "";
}

/** Limpia lo que llega del navegador antes de guardarlo. */
function limpiarMensajes(v: unknown): MensajeGuardado[] {
  if (!Array.isArray(v)) return [];
  return v.slice(-MAX_MENSAJES).flatMap((m): MensajeGuardado[] => {
    if (typeof m !== "object" || m === null) return [];
    const o = m as Record<string, unknown>;
    if (o.role !== "user" && o.role !== "bot") return [];
    const text = texto(o.text, 4000);
    if (!text) return [];
    const links = Array.isArray(o.links)
      ? o.links.slice(0, 6).flatMap((l) => {
          const e = l as Record<string, unknown>;
          const url = texto(e?.url, 500);
          return url.startsWith("https://") ? [{ label: texto(e.label, 120), url }] : [];
        })
      : [];
    const f = o.img as Record<string, unknown> | null | undefined;
    const src = texto(f?.src, 200);
    const img = f && src.startsWith("/calzado/") ? { src, alt: texto(f.alt, 200), credito: texto(f.credito, 200), fuente: texto(f.fuente, 500) } : null;
    // Galería de nutrición o calzado: solo fotos guardadas en la app.
    const galeria = Array.isArray(o.galeria)
      ? o.galeria.slice(0, 4).flatMap((g) => {
          const e = g as Record<string, unknown>;
          const gsrc = texto(e?.src, 200);
          return (gsrc.startsWith("/nutricion/") || gsrc.startsWith("/calzado/")) && !gsrc.includes("..")
            ? [{ src: gsrc, alt: texto(e.alt, 200), credito: texto(e.credito, 200), fuente: texto(e.fuente, 500) }]
            : [];
        })
      : [];
    return [{ role: o.role, text, links, img, ...(galeria.length ? { galeria } : {}) }];
  });
}

export async function listarConversaciones(): Promise<ResumenChat[]> {
  const db = supabaseServidor();
  const uid = await usuarioId();
  if (!db || !uid) return [];
  const { data, error } = await db
    .from("conversaciones")
    .select("id, titulo, actualizado")
    .eq("user_id", uid)
    .order("actualizado", { ascending: false })
    .limit(30);
  if (error) {
    console.error("Supabase listar:", error.message);
    return [];
  }
  return data ?? [];
}

export async function abrirConversacion(id: string): Promise<MensajeGuardado[] | null> {
  const db = supabaseServidor();
  const uid = await usuarioId();
  if (!db || !uid || !ES_ID.test(id)) return null;
  const { data, error } = await db.from("conversaciones").select("mensajes").eq("id", id).eq("user_id", uid).maybeSingle();
  if (error || !data) return null;
  return limpiarMensajes(data.mensajes);
}

/** Crea o actualiza un chat. Devuelve su id, o null si no se pudo guardar. */
export async function guardarConversacion(id: string | null, mensajes: unknown): Promise<string | null> {
  const db = supabaseServidor();
  const uid = await usuarioId();
  const lista = limpiarMensajes(mensajes);
  if (!db || !uid || lista.length === 0) return null;
  const primera = lista.find((m) => m.role === "user")?.text ?? "Conversación";
  const titulo = primera.length > 60 ? primera.slice(0, 57) + "…" : primera;
  const ahora = new Date().toISOString();

  if (id && ES_ID.test(id)) {
    const { data, error } = await db
      .from("conversaciones")
      .update({ mensajes: lista, titulo, actualizado: ahora })
      .eq("id", id)
      .eq("user_id", uid)
      .select("id")
      .maybeSingle();
    if (!error && data) return data.id;
  }
  const { data, error } = await db.from("conversaciones").insert({ user_id: uid, mensajes: lista, titulo, actualizado: ahora }).select("id").single();
  if (error) {
    console.error("Supabase guardar:", error.message);
    return null;
  }
  return data.id;
}

export async function borrarConversacion(id: string): Promise<boolean> {
  const db = supabaseServidor();
  const uid = await usuarioId();
  if (!db || !uid || !ES_ID.test(id)) return false;
  const { error } = await db.from("conversaciones").delete().eq("id", id).eq("user_id", uid);
  return !error;
}
