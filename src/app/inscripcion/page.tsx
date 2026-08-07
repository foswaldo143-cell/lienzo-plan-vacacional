import { getCatalog } from "@/lib/data";
import { TopBar } from "@/components/TopBar";
import { RegistrationForm } from "@/components/RegistrationForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Datos del niño · Lienzo" };

export default async function InscripcionPage() {
  const { days, packages } = await getCatalog();
  return (
    <main className="min-h-screen pb-40">
      <TopBar back="/carrito" title="Datos de la inscripción" />
      <div className="mx-auto max-w-2xl px-5 pt-6">
        <RegistrationForm days={days} packages={packages} />
      </div>
    </main>
  );
}
