import { getCatalog } from "@/lib/data";
import { TopBar } from "@/components/TopBar";
import { CartSummary } from "@/components/CartSummary";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tu resumen · Lienzo" };

export default async function CarritoPage() {
  const { days, packages } = await getCatalog();
  return (
    <main className="min-h-screen pb-32">
      <TopBar back="/" title="Resumen de tu inscripción" />
      <div className="mx-auto max-w-2xl px-5 pt-6">
        <CartSummary days={days} packages={packages} />
      </div>
    </main>
  );
}
