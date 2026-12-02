import Link from "next/link";
import ThemeToggle from "./components/ThemeToggle";

const investmentGroups = [
  {
    name: "RENDA FIXA",
    description:
      "Explore investimentos com diferentes características de rentabilidade, prazo, liquidez e risco.",
    subcategories: [
      "Tesouro Direto",
      "CDB",
      "LCI/LCA",
      "Poupança",
      "Crédito Privado",
    ],
    symbol: "▤",
    color: "text-emerald-300",
    background: "bg-emerald-400/10",
    border: "hover:border-emerald-300/25",
  },
  {
    name: "RENDA VARIÁVEL",
    description:
      "Conheça ativos sujeitos às oscilações do mercado e analise seus indicadores antes de decidir.",
    subcategories: ["Ações", "FIIs", "ETFs", "BDRs"],
    symbol: "↗",
    color: "text-sky-300",
    background: "bg-sky-400/10",
    border: "hover:border-sky-300/25",
  },
  {
    name: "FUNDOS E ALTERNATIVOS",
    description:
      "Explore outras formas de diversificação e construção de patrimônio.",
    subcategories: ["Fundos", "Previdência", "Criptomoedas", "Imóveis"],
    symbol: "◇",
    color: "text-amber-300",
    background: "bg-amber-400/10",
    border: "hover:border-amber-300/25",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_22%,rgba(30,99,190,0.18),transparent_38%),radial-gradient(ellipse_at_12%_82%,rgba(16,185,129,0.08),transparent_30%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex h-[84px] items-center justify-between border-b border-white/[0.08]">
          <Link href="/" className="group flex items-center gap-3" aria-label="InvestLab, início">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-400 text-[#07111f] shadow-lg shadow-emerald-400/15">
              <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                <path d="M4 17.5 9.2 12l3.5 3.2L20 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14.8 7.5H20v5.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-xl font-semibold tracking-tight text-white">
              Invest<span className="text-emerald-300">Lab</span>
            </span>
          </Link>
          <ThemeToggle />
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-400 sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            Um jeito novo de aprender
          </div>
        </header>

        <section className="grid flex-1 items-center gap-14 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-3.5 py-2 text-xs font-medium tracking-wide text-emerald-200">
              <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                <path d="m10 2 1.8 5.3L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.7L10 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="m16 13 .9 2.1L19 16l-2.1.9L16 19l-.9-2.1L13 16l2.1-.9L16 13Z" fill="currentColor" />
              </svg>
              EDUCAÇÃO FINANCEIRA NA PRÁTICA
            </div>

            <h1 className="max-w-[620px] text-[2.8rem] leading-[1.08] font-semibold tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.25rem]">
              Aprenda a investir{" "}
              <span className="bg-gradient-to-r from-sky-300 via-emerald-300 to-emerald-200 bg-clip-text text-transparent">
                tomando decisões.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              Monte sua carteira, enfrente diferentes cenários econômicos e descubra como suas decisões impactam seu patrimônio ao longo do tempo.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href="/desafio"
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-emerald-400 px-7 text-base font-semibold text-[#07111f] shadow-xl shadow-emerald-500/15 transition hover:-translate-y-0.5 hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Começar desafio
                <svg viewBox="0 0 20 20" fill="none" className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <span className="inline-flex items-center gap-2 text-sm text-slate-400">
                <svg viewBox="0 0 20 20" fill="none" className="size-4 text-sky-300" aria-hidden="true">
                  <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M10 6v4l2.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                No seu ritmo, sem complicação
              </span>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0 text-emerald-400" aria-hidden="true">
                <path d="M10 2.5 4 5v4.2c0 3.7 2.5 6.7 6 8.3 3.5-1.6 6-4.6 6-8.3V5l-6-2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="m7.5 10 1.7 1.7 3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Simulação 100% educacional com dados fictícios.
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px] lg:ml-auto">
            <div aria-hidden="true" className="absolute -inset-6 rounded-[2rem] bg-sky-500/[0.08] blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.11] bg-[#0c1929]/90 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-300">Sua carteira simulada</div>
                  <div className="mt-1 text-xs text-slate-500">Acompanhe suas escolhas</div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.08] px-2.5 py-1.5 text-[11px] font-medium text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  MODO SIMULAÇÃO
                </span>
              </div>

              <div className="mt-8 flex items-end justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500">Patrimônio total</div>
                  <div className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">R$ 10.000</div>
                </div>
                <div className="mb-1 inline-flex items-center gap-1 rounded-lg bg-emerald-400/10 px-2.5 py-1.5 text-sm font-medium text-emerald-300">
                  <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
                    <path d="m3 10 4-4 3 3 3-4m0 0H9m4 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  +8,4%
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/[0.06] bg-[#081321]/70 px-3 pt-4 pb-2 sm:px-4">
                <div className="mb-1 flex justify-between text-[10px] text-slate-600">
                  <span>INÍCIO</span>
                  <span>EVOLUÇÃO SIMULADA</span>
                  <span>AGORA</span>
                </div>
                <svg viewBox="0 0 440 150" fill="none" className="h-36 w-full" role="img" aria-label="Gráfico ilustrativo de evolução simulada do patrimônio">
                  <defs>
                    <linearGradient id="chartFill" x1="220" y1="0" x2="220" y2="150" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#34D399" stopOpacity=".2" />
                      <stop offset="1" stopColor="#34D399" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="chartLine" x1="20" y1="105" x2="410" y2="30" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#38BDF8" />
                      <stop offset="1" stopColor="#34D399" />
                    </linearGradient>
                  </defs>
                  <path d="M0 35H440M0 75H440M0 115H440" stroke="white" strokeOpacity=".06" strokeDasharray="4 6" />
                  <path d="M0 124C28 116 38 102 66 108s34 8 52-5 33-4 50-16 32 6 51-6 28-28 48-18 25 4 43-12 28 4 44-13 25 3 40-12 28-10 46-18v132H0V124Z" fill="url(#chartFill)" />
                  <path d="M0 124C28 116 38 102 66 108s34 8 52-5 33-4 50-16 32 6 51-6 28-28 48-18 25 4 43-12 28 4 44-13 25 3 40-12 28-10 46-18" stroke="url(#chartLine)" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="440" cy="20" r="5" fill="#34D399" />
                  <circle cx="440" cy="20" r="9" stroke="#34D399" strokeOpacity=".25" strokeWidth="4" />
                </svg>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                  <div className="text-[11px] text-slate-500">Cenário</div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <span className="size-1.5 rounded-full bg-sky-300" />
                    Em evolução
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                  <div className="text-[11px] text-slate-500">Decisões</div>
                  <div className="mt-1.5 text-xs font-medium text-slate-200">Suas escolhas</div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                  <div className="text-[11px] text-slate-500">Aprendizado</div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-300">
                    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
                      <path d="m8 1.5 1.7 4.8 4.8 1.7-4.8 1.7L8 14.5l-1.7-4.8L1.5 8l4.8-1.7L8 1.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                    </svg>
                    Na prática
                  </div>
                </div>
              </div>
            </div>
            <div aria-hidden="true" className="absolute -right-4 -bottom-5 -z-10 size-28 rounded-full border border-sky-300/10" />
            <div aria-hidden="true" className="absolute -right-9 -bottom-10 -z-10 size-28 rounded-full border border-sky-300/[0.06]" />
          </div>
        </section>

        <section id="ativos" className="relative border-t border-white/[0.08] py-8 sm:py-10">
          <div className="mb-5 flex flex-col gap-1 sm:mb-6">
            <div>
              <h2 className="text-base font-semibold text-white sm:text-lg">Explore o universo dos investimentos</h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">Conheça diferentes caminhos para construir uma carteira de acordo com seu perfil.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {investmentGroups.map((group) => (
              <div
                key={group.name}
                className={`group rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 transition hover:-translate-y-0.5 ${group.border} hover:bg-white/[0.055] sm:p-6 sm:last:col-span-2 sm:last:w-1/2 sm:last:justify-self-center xl:last:col-span-1 xl:last:w-auto`}
              >
                <div className={`flex size-11 items-center justify-center rounded-xl text-xl ${group.background} ${group.color}`} aria-hidden="true">
                  {group.symbol}
                </div>
                <h3 className="mt-4 text-sm font-semibold tracking-wide text-slate-100 sm:text-base">{group.name}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">{group.description}</p>
                <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] leading-5 text-slate-500 sm:text-xs">
                  {group.subcategories.join(" • ")}
                </p>
              </div>
            ))}
          </div>
          <footer className="flex flex-col items-center justify-between gap-2 py-6 text-[11px] text-slate-600 sm:flex-row">
            <span>InvestLab · Aprender hoje para decidir melhor amanhã.</span>
            <span>Conteúdo educacional. Não constitui recomendação de investimento.</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
