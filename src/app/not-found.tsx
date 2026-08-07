import Link from "next/link";
import { Wordmark } from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-5 text-center">
      <Wordmark />
      <h1 className="mt-8 font-display text-[30px] font-700 text-ink">No encontramos esta página</h1>
      <p className="mt-2 text-[15px] text-ink-soft">
        Puede que el enlace esté incompleto o que la inscripción ya no exista.
      </p>
      <Link href="/" className="btn-primary mt-7">Ir al catálogo</Link>
    </main>
  );
}
