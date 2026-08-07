import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { getDays, getPackages, getTaken } from "@/lib/data";
import { AdminPanel } from "@/components/AdminPanel";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inscripciones · Lienzo", robots: { index: false, follow: false } };

export default async function Panel() {
  if (!isAdmin()) redirect("/admin");

  const [{ data }, days, packages, taken] = await Promise.all([
    db()
      .from("registrations")
      .select("*, children(*)")
      .order("created_at", { ascending: false }),
    getDays(true),
    getPackages(true),
    getTaken(),
  ]);

  return (
    <AdminPanel
      registrations={(data ?? []) as unknown as Registration[]}
      days={days}
      packages={packages}
      taken={taken}
    />
  );
}
