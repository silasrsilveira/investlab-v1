import Link from "next/link";
import BrandLogo from "../components/BrandLogo";
import { isSupabaseConfigured } from "../lib/supabase/server";
import LoginForm from "./LoginForm";

export default function AccessPage() {
  const configured = isSupabaseConfigured();
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-lg">
        <header className="mb-8 flex justify-center">
          <BrandLogo />
        </header>
        <section className="rounded-3xl border border-white/10 bg-[#0c1929] p-6 sm:p-8">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-sky-300">
            ÁREA DE TURMAS
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">
            Acesse sua conta
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Entre com a conta criada ou convidada pelo administrador do
            Supabase. O papel de professor é atribuído administrativamente.
          </p>
          {configured ? (
            <LoginForm />
          ) : (
            <p role="alert" className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100">
              A integração ainda não está configurada. Defina a URL e a
              publishable/anon key do Supabase no ambiente e aplique a migração
              de turmas.
            </p>
          )}
          <div className="mt-6 border-t border-white/[0.08] pt-4 text-center">
            <Link href="/" className="text-sm text-slate-400 hover:text-white">
              Voltar ao InvestLab
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
