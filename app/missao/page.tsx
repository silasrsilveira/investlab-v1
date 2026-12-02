"use client";

import Link from "next/link";
import ThemeToggle from "../components/ThemeToggle";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  INVESTMENT_MACRO_CATEGORIES,
  INVESTMENT_PROFILE_RULES,
  INVESTMENT_SUBCATEGORIES,
  PRIVATE_CREDIT_INSTRUMENTS,
  isInvestmentProfile,
} from "../lib/investment-categories";
import { REQUIRED_TOTAL } from "../lib/market-mission";

const macroCategoryIcons = {
  fixedIncome: {
    icon: "▤",
    tone: "text-emerald-300",
    background: "bg-emerald-400/10",
    border: "border-emerald-300/15",
  },
  variableIncome: {
    icon: "↗",
    tone: "text-sky-300",
    background: "bg-sky-400/10",
    border: "border-sky-300/15",
  },
  fundsAndAlternatives: {
    icon: "◇",
    tone: "text-violet-300",
    background: "bg-violet-400/10",
    border: "border-violet-300/15",
  },
} as const;

const profileNames = {
  conservador: "Conservador",
  moderado: "Moderado",
  arrojado: "Arrojado",
} as const;

const macroCategories = INVESTMENT_MACRO_CATEGORIES.map((category) => ({
  ...category,
  ...macroCategoryIcons[category.id],
}));

const steps = [
  {
    title: "Analise",
    description: "Estude os indicadores disponíveis.",
    icon: "⌕",
    tone: "text-sky-300",
    background: "bg-sky-400/10",
  },
  {
    title: "Escolha",
    description:
      "Monte sua carteira sem saber antecipadamente quais ativos terão melhor resultado.",
    icon: "◇",
    tone: "text-violet-300",
    background: "bg-violet-400/10",
  },
  {
    title: "Invista",
    description:
      "Defina quanto do seu capital será aplicado em cada investimento.",
    icon: "↗",
    tone: "text-emerald-300",
    background: "bg-emerald-400/10",
  },
  {
    title: "Enfrente o mercado",
    description: "Avance pela linha do tempo e enfrente eventos econômicos.",
    icon: "⌁",
    tone: "text-amber-300",
    background: "bg-amber-400/10",
  },
  {
    title: "Decida",
    description:
      "Durante crises e oportunidades, você poderá manter, comprar, vender ou rebalancear.",
    icon: "◎",
    tone: "text-rose-300",
    background: "bg-rose-400/10",
  },
  {
    title: "Descubra o resultado",
    description: "Compare seu patrimônio no curto, médio e longo prazo.",
    icon: "✦",
    tone: "text-teal-300",
    background: "bg-teal-400/10",
  },
] as const;

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export default function MissaoPage() {
  const { draft } = useChallengeDraft();

  const capitalValue =
    draft.capitalChoice === "outro"
      ? Number(draft.customCapital)
      : Number(draft.capitalChoice || 0);
  const formattedCapital = currencyFormatter.format(
    Number.isFinite(capitalValue) ? capitalValue : 0,
  );
  const participantName = draft.name.trim() || "participante";
  const profile = isInvestmentProfile(draft.profile) ? draft.profile : null;
  const profileRules = profile ? INVESTMENT_PROFILE_RULES[profile] : null;
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_10%,rgba(30,99,190,0.16),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(16,185,129,0.08),transparent_32%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.08]">
          <Link href="/" className="flex items-center gap-3" aria-label="InvestLab, início">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-400 text-[#07111f]">
              <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
                <path d="M4 17.5 9.2 12l3.5 3.2L20 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14.8 7.5H20v5.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">
              Invest<span className="text-emerald-300">Lab</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="text-xs font-medium text-slate-500 sm:text-sm">
              Desafio de investimentos
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-5xl flex-1 py-8 sm:py-12">
          <div className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:mb-10 sm:flex sm:items-center sm:gap-6 sm:px-6 sm:py-5">
            <div className="flex shrink-0 items-center justify-between gap-4 sm:block">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-emerald-300">
                ETAPA 2 DE 4
              </div>
              <div className="text-sm font-medium text-slate-200 sm:mt-1.5">
                Sua missão
              </div>
            </div>
            <div
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.08] sm:mt-0 sm:flex-1"
              role="progressbar"
              aria-label="Progresso do desafio"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={2}
            >
              <div className="h-full w-2/4 rounded-full bg-gradient-to-r from-sky-400 to-emerald-300" />
            </div>
            <span className="mt-2 hidden shrink-0 text-xs text-slate-500 sm:block">
              50% concluído
            </span>
          </div>

          <section className="mb-7 sm:mb-9">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-3 py-1.5 text-[11px] font-medium tracking-wide text-emerald-200">
              <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                <path d="m10 2 1.8 5.3L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.7L10 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="m16 13 .9 2.1L19 16l-2.1.9L16 19l-.9-2.1L13 16l2.1-.9L16 13Z" fill="currentColor" />
              </svg>
              SUA JORNADA COMEÇA AQUI
            </div>
            <h1 className="text-3xl leading-tight font-semibold tracking-[-0.035em] text-white sm:text-4xl">
              Bem-vindo ao desafio,{" "}
              <span className="bg-gradient-to-r from-sky-300 to-emerald-300 bg-clip-text text-transparent">
                {participantName}!
              </span>
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
              Você tem{" "}
              <span className="font-semibold text-emerald-300">
                R$ {formattedCapital}
              </span>{" "}
              para construir uma carteira capaz de atravessar diferentes cenários econômicos.
            </p>
          </section>

          <section className="mission-highlight relative mb-6 overflow-hidden rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-400/[0.09] via-[#0c1929]/95 to-[#0c1929]/90 p-5 sm:mb-7 sm:p-7">
            <div aria-hidden="true" className="absolute -top-20 -right-16 size-56 rounded-full bg-emerald-400/[0.07] blur-3xl" />
            <div className="relative flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-300">
                <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
                  <path d="m12 2 2.2 6.5L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.5L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" fill="currentColor" />
                </svg>
              </span>
              <div>
                <div className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-emerald-300">
                  MISSÃO
                </div>
                <p className="text-sm leading-6 text-slate-200 sm:text-base sm:leading-7">
                  Construa sua carteira analisando os investimentos disponíveis. Não existe uma resposta pronta. Você deverá interpretar os indicadores, avaliar riscos e tomar suas próprias decisões.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-6 sm:mb-7">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                Classes de investimento
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Explore as três macrocategorias e suas subcategorias.
              </p>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {macroCategories.map((category) => (
                <article
                  key={category.id}
                  className={`rounded-2xl border ${category.border} bg-[#0c1929]/75 p-5 sm:p-6`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-xl ${category.background} ${category.tone}`} aria-hidden="true">
                      {category.icon}
                    </span>
                    <h3 className="text-sm font-semibold tracking-wide text-white sm:text-base">
                      {category.name.toUpperCase()}
                    </h3>
                  </div>
                  <p className="mt-4 min-h-12 text-sm leading-6 text-slate-400">
                    {category.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {category.subcategories.map((subcategory) => {
                      const isBlocked =
                        profileRules?.blockedSubcategories.includes(
                          subcategory,
                        ) ?? false;
                      const isOptional =
                        subcategory === INVESTMENT_SUBCATEGORIES.savings;

                      return (
                        <span
                          key={subcategory}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                            isBlocked
                              ? "border-rose-300/15 bg-rose-300/[0.04] text-slate-500"
                              : "border-white/[0.07] bg-white/[0.025] text-slate-300"
                          }`}
                        >
                          {isBlocked && (
                            <svg viewBox="0 0 16 16" fill="none" className="size-3.5 text-rose-300/70" aria-hidden="true">
                              <rect x="3.25" y="7" width="9.5" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
                              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" />
                            </svg>
                          )}
                          {subcategory}
                          {isOptional && (
                            <span className="text-[10px] text-slate-500">
                              opcional
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                  {category.id === "fixedIncome" && (
                    <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs leading-5 text-slate-500">
                      Crédito Privado incluirá futuramente:{" "}
                      {PRIVATE_CREDIT_INSTRUMENTS.join(", ")}.
                    </p>
                  )}
                  {profile === "conservador" &&
                    category.id === "variableIncome" && (
                      <p className="mt-4 flex items-center gap-2 border-t border-rose-300/10 pt-3 text-xs font-medium text-rose-200/80">
                        <span className="size-1.5 rounded-full bg-rose-300/70" />
                        Bloqueada para este perfil
                      </p>
                    )}
                  {category.id === "fundsAndAlternatives" &&
                    profile === "conservador" && (
                      <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs leading-5 text-slate-500">
                        Criptomoedas ficam indisponíveis neste perfil.
                      </p>
                    )}
                </article>
              ))}
            </div>
          </section>

          {profile === "conservador" && (
            <aside className="mb-6 flex gap-3 rounded-2xl border border-sky-300/20 bg-sky-300/[0.055] p-4 sm:mb-7 sm:p-5">
              <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 size-5 shrink-0 text-sky-300" aria-hidden="true">
                <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M10 9v4m0-6h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <p className="text-xs leading-5 text-sky-100/80 sm:text-sm sm:leading-6">
                Neste desafio, o perfil Conservador priorizará Renda Fixa, Previdência e Fundos de menor volatilidade. Os investimentos de Renda Variável e Criptomoedas não estarão disponíveis.
              </p>
            </aside>
          )}

          <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:mb-7 sm:p-7">
            <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  Sua carteira
                </h2>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  {profile
                    ? `Distribuição obrigatória para o perfil ${profileNames[profile]}`
                    : "Selecione um perfil na etapa de configuração para ver a distribuição."}
                </p>
              </div>
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-300/15 bg-sky-300/[0.06] px-3 py-1.5 text-xs font-medium text-sky-200">
                <span className="size-1.5 rounded-full bg-sky-300" />
                Total: 0/{REQUIRED_TOTAL}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {INVESTMENT_MACRO_CATEGORIES.map((category) => {
                const required = profileRules?.allocation[category.id] ?? null;
                const isBlocked = required === 0;
                return (
                <div
                  key={category.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 ${
                    isBlocked
                      ? "border-rose-300/10 bg-rose-300/[0.025]"
                      : "border-white/[0.06] bg-[#081321]/70"
                  }`}
                >
                  <span className="text-sm font-medium text-slate-300">
                    {category.name}
                  </span>
                  {isBlocked ? (
                    <span className="text-right text-xs font-medium text-rose-200/70">
                      Bloqueada para este perfil
                    </span>
                  ) : required === null ? (
                    <span className="text-sm font-semibold text-slate-500">
                      —/—
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400">
                      <span className="size-1.5 rounded-full bg-slate-600" />
                      0/{required}
                    </span>
                  )}
                </div>
                );
              })}
            </div>
            {profileRules && (
              <>
                <div className="mt-4 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-5 text-slate-400">
                    {profileRules.mandatorySubcategorySelections.length > 0
                      ? profileRules.mandatorySubcategorySelections
                          .map((rule) => rule.label)
                          .join(" · ")
                      : [
                          profileRules.minimumDistinctSubcategories.fixedIncome
                            ? `Pelo menos ${profileRules.minimumDistinctSubcategories.fixedIncome} subcategorias diferentes de Renda Fixa`
                            : null,
                          profileRules.minimumDistinctSubcategories.variableIncome
                            ? `Pelo menos ${profileRules.minimumDistinctSubcategories.variableIncome} subcategorias diferentes de Renda Variável`
                            : null,
                          profileRules.requiresLiquidFixedIncome
                            ? "Pelo menos 1 investimento de Renda Fixa com liquidez"
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                  </p>
                  <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-2 text-xs text-slate-400">
                    Poupança opcional
                    <span className="font-semibold text-slate-300">R$ 0,00</span>
                  </span>
                </div>
              </>
            )}
          </section>

          <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:mb-7 sm:p-7">
            <div className="mb-4">
              <div className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
                REGRAS EDUCACIONAIS DE ALOCAÇÃO
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-white sm:text-lg">
                Limites da simulação
              </h2>
            </div>
            <ul className="grid gap-3 text-xs leading-5 text-slate-400 sm:grid-cols-2 sm:text-sm">
              <li className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-[#081321]/70 p-3.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-300" />
                {profileRules && profile
                  ? `O limite por ativo para o perfil ${profileNames[profile]} é ${profileRules.maxAssetConcentrationPercent}% do capital inicial.`
                  : "O limite por ativo varia de acordo com o perfil do participante."}
              </li>
              <li className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-[#081321]/70 p-3.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sky-300" />
                O perfil Conservador não poderá investir em Renda Variável ou Criptomoedas.
              </li>
              <li className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-[#081321]/70 p-3.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet-300" />
                O perfil Moderado terá limite futuro de 5% do patrimônio em Criptomoedas.
              </li>
              <li className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-[#081321]/70 p-3.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-300" />
                O perfil Arrojado terá limite futuro de 10% do patrimônio em Criptomoedas.
              </li>
              <li className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-[#081321]/70 p-3.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-lime-300" />
                Poupança não terá quantidade mínima obrigatória.
              </li>
              <li className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-[#081321]/70 p-3.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-slate-400" />
                Manter dinheiro sem investir será permitido futuramente como saldo em caixa.
              </li>
            </ul>
          </section>

          <section className="mb-6 sm:mb-7">
            <div className="mb-4">
              <div className="text-[10px] font-semibold tracking-[0.18em] text-sky-300">
                COMO FUNCIONARÁ O DESAFIO
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-white sm:text-lg">
                Da análise ao resultado
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((step, index) => (
                <article
                  key={step.title}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-white/[0.13] hover:bg-white/[0.04] sm:p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className={`flex size-10 items-center justify-center rounded-xl text-xl ${step.background} ${step.tone}`} aria-hidden="true">
                      {step.icon}
                    </span>
                    <span className="text-xs font-medium tracking-wider text-slate-600">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-slate-100">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-400 sm:text-sm">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <aside className="mb-7 flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/[0.055] p-4 sm:mb-8 sm:p-5">
            <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden="true">
              <path d="M10 2.5 2.8 15a1.2 1.2 0 0 0 1 1.8h12.4a1.2 1.2 0 0 0 1-1.8L10 2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              <path d="M10 7v4m0 2.5v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <p className="text-xs leading-5 text-amber-100/80 sm:text-sm sm:leading-6">
              Todos os ativos, empresas, indicadores, preços, eventos e resultados apresentados no InvestLab são fictícios e possuem finalidade exclusivamente educacional. A poupança fará parte da simulação para permitir comparações com outras classes de investimentos. A poupança também fará parte da simulação para permitir comparações com outras classes de investimentos.
            </p>
          </aside>

          <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/desafio"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
            >
              <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Voltar
            </Link>
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <Link
                href="/mercado"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-emerald-400 px-6 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Entrar no mercado
                <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <span className="text-center text-[11px] text-slate-500 sm:text-right">
                Etapa 3: escolha seus investimentos.
              </span>
            </div>
          </div>

          <footer className="mt-8 border-t border-white/[0.08] py-5 text-center text-[11px] text-slate-600">
            Simulação 100% educacional com dados fictícios.
          </footer>
        </div>
      </div>
    </main>
  );
}
