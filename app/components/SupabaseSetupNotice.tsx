import Link from "next/link";

export default function SupabaseSetupNotice() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
      <section className="mx-auto max-w-xl rounded-3xl border border-amber-300/20 bg-[#0c1929] p-6 sm:p-8">
        <p className="text-[10px] font-semibold tracking-[0.18em] text-amber-200">
          CONFIGURAÇÃO NECESSÁRIA
        </p>
        <h1 className="mt-2 text-xl font-semibold text-white">
          Conecte o projeto Supabase
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Defina NEXT_PUBLIC_SUPABASE_URL e a publishable/anon key do Supabase
          no ambiente, aplique a migração de turmas e reinicie o aplicativo
          para habilitar o acesso.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-10 items-center rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 hover:bg-white/[0.04]"
        >
          Voltar ao InvestLab
        </Link>
      </section>
    </main>
  );
}
