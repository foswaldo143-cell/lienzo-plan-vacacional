import { createClient } from "@supabase/supabase-js";

/**
 * Cliente de Supabase para uso EXCLUSIVO en el servidor.
 * Usa la service_role key, por eso nunca debe importarse en un
 * componente marcado con "use client".
 *
 * Importante: forzamos `cache: "no-store"` para que Next.js NUNCA
 * guarde en caché las respuestas. Así, cuando cambias un precio o un
 * cupo desde el panel, el catálogo lo refleja de inmediato.
 */
export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Faltan las variables SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
