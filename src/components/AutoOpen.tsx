"use client";
import { useEffect } from "react";

/** Abre WhatsApp automáticamente una sola vez al llegar a la página. */
export function AutoOpen({ url }: { url: string }) {
  useEffect(() => {
    const key = `lienzo:wa:${url.slice(-24)}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    const t = setTimeout(() => {
      window.location.href = url;
    }, 900);
    return () => clearTimeout(t);
  }, [url]);
  return null;
}
