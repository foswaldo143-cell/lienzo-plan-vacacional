import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { LoginForm } from "@/components/LoginForm";
import { Logo } from "@/components/Brand";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel · Lienzo", robots: { index: false, follow: false } };

export default function AdminLogin() {
  if (isAdmin()) redirect("/admin/panel");
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
      <div className="card p-7 animate-fade-up">
        <Logo className="h-11 w-11" />
        <h1 className="mt-4 font-display text-[27px] font-700 leading-tight text-ink">
          Panel de inscripciones
        </h1>
        <p className="mt-1.5 text-[14px] text-ink-soft">
          Plan Vacacional de Arte · 24 al 28 de agosto
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
