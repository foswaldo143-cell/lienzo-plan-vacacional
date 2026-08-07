"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) {
      router.replace("/admin/panel");
      router.refresh();
    } else {
      setErr("Contraseña incorrecta.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <div>
        <label className="label">Contraseña</label>
        <input
          className="input"
          type="password"
          value={pw}
          autoFocus
          onChange={(e) => setPw(e.target.value)}
          placeholder="••••••••"
        />
      </div>
      {err && <p className="text-[13.5px] font-semibold text-terracota-dark">{err}</p>}
      <button className="btn-primary w-full" disabled={busy || !pw}>
        {busy ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
