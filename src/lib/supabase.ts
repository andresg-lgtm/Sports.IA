import "server-only";

// Conexión a Supabase desde el servidor, con la clave secreta.
// Nunca se usa en el navegador: la tabla tiene RLS y no tiene políticas públicas.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

/** Devuelve el cliente de Supabase, o null si faltan las claves (así la app no se rompe). */
export function supabaseServidor(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) return null;
  if (!cliente) cliente = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}
