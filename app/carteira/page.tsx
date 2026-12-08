"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import BrandLogo from "../components/BrandLogo";
import Footer from "../components/Footer";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import {
  INVESTMENT_MACRO_CATEGORIES,
  INVESTMENT_PROFILE_RULES,
  isInvestmentProfile,
} from "../lib/investment-categories";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  calculatePortfolioAllocation,
  formatCurrencyFromCents,
  formatPercentage,
  getAllocationInputError,
  getInitialCapitalCents,
  type PortfolioAllocationSummary,
} from "../lib/portfolio-allocation";
import {
  createInitialSimulationState,
  createSimulationSeed,
} from "../lib/simulationEngine";
import { REQUIRED_TOTAL } from "../lib/market-mission";
import type { Investment } from "../types/investment";

const profileLabels = {
  conservador: "Conservador",
  moderado: "Moderado",
  arrojado: "Arrojado",
} as const;

type AllocationError = "concentration" | "insufficient-capital";

export default function CarteiraPage() {
  const { draft, isHydrated, setDraft } = useChallengeDraft();
  const router = useRouter();
  const [allocationErrors, setAllocationErrors] = useState<
    Record<string, AllocationError>
  >({});
  const [reviewOpen, setReviewOpen] = useState(false);

  const profile = isInvestmentProfile(draft.profile) ? draft.profile : null;
  const investments = useMemo(
    () =>
      draft.selectedInvestmentIds.flatMap((id) => {
        const investment = INVESTMENTS.find((item) => item.id === id);
        return investment ? [investment] : [];
      }),
    [draft.selectedInvestmentIds],
  );
  const initialCapitalCents = getInitialCapitalCents(
    draft.capitalChoice,
    draft.customCapital,
  );
  const allocation = useMemo(
    () =>
      profile
        ? calculatePortfolioAllocation(
            investments,
            draft.investmentAllocations,
            initialCapitalCents,
            profile,
          )
        : null,
    [draft.investmentAllocations, initialCapitalCents, investments, profile],
  );
  const maximumPercent = profile
    ? INVESTMENT_PROFILE_RULES[profile].maxAssetConcentrationPercent
    : 0;
  const maximumPerAssetCents = Math.floor(
    (initialCapitalCents * maximumPercent) / 100,
  );

  function startSimulation() {
    if (!allocation?.complete || allocation.assets.length !== REQUIRED_TOTAL) {
      return;
    }

    const allocationsCents = Object.fromEntries(
      allocation.assets.map((asset) => [
        asset.investment.id,
        asset.amountCents,
      ]),
    );
    const seed =
      draft.classroomSettings?.seed ??
      createSimulationSeed(
        draft.name,
        initialCapitalCents,
        investments,
        allocationsCents,
      );
    const simulationState = createInitialSimulationState(
      seed,
      investments,
      allocationsCents,
      initialCapitalCents,
    );

    setDraft((current) => ({ ...current, simulationState }));
    router.push("/simulacao");
  }

  function updateAllocation(investment: Investment, value: string) {
    if (!profile) return;
    const error = getAllocationInputError(
      value,
      investment,
      investments,
      draft.investmentAllocations,
      initialCapitalCents,
      profile,
    );

    if (error) {
      setAllocationErrors((current) => ({
        ...current,
        [investment.id]: error,
      }));
      return;
    }

    setAllocationErrors({});
    setDraft((current) => ({
      ...current,
      investmentAllocations: {
        ...current.investmentAllocations,
        [investment.id]: value,
      },
    }));
  }

  const canAllocate = Boolean(
    profile && investments.length > 0 && initialCapitalCents > 0,
  );

  useEffect(() => {
    if (!isHydrated) return;
    router.replace(draft.simulationState ? "/simulacao" : "/mercado");
  }, [draft.simulationState, isHydrated, router]);

  if (!isHydrated || !draft.simulationState) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center">
          <h1 className="text-xl font-semibold text-white">
            A carteira é montada no Mercado
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Escolha os ativos e informe os valores diretamente nas telas de
            investimento.
          </p>
          <Link
            href="/mercado"
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
          >
            Voltar ao Mercado
          </Link>
        </div>
      </main>
    );
  }

  if (draft.simulationState) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center">
          <h1 className="text-xl font-semibold text-white">
            Abrindo sua simulação
          </h1>
        </div>
      </main>
    );
  }

  if (isHydrated && draft.initialQuizScore === null) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl">
          <header className="mb-8 flex justify-center">
            <BrandLogo />
          </header>
          <section className="rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center sm:p-9">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-sky-300">
              ETAPA EDUCACIONAL
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              Faça o quiz inicial antes de montar sua carteira
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              São 10 perguntas rápidas. A pontuação serve como referência do seu
              conhecimento atual; respostas erradas não bloqueiam a jornada.
            </p>
            <Link
              href="/quiz/inicial"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300"
            >
              Começar quiz
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_10%,rgba(30,99,190,0.16),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(16,185,129,0.08),transparent_32%)]"
      />
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-4 sm:px-7 lg:px-10">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/[0.08]">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:block">
              Etapa 4 de 4 · Alocação manual
            </span>
            <ThemeToggle />
          </div>
        </header>

        <div className="sticky top-0 z-30 -mx-4 border-b border-white/[0.08] bg-[#07111f]/95 px-4 py-3 backdrop-blur-xl sm:-mx-7 sm:px-7 lg:-mx-10 lg:px-10">
          <div className="mx-auto max-w-[1420px]">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <CapitalMetric
                label="Capital inicial"
                value={formatCurrencyFromCents(initialCapitalCents)}
                detail={profile ? `Perfil ${profileLabels[profile]}` : "Perfil não definido"}
              />
              <CapitalMetric
                label="Investido"
                value={formatCurrencyFromCents(allocation?.investedCents ?? 0)}
                detail={formatPercentage(allocation?.investedPercentage ?? 0)}
                accent
              />
              <CapitalMetric
                label="Caixa disponível"
                value={formatCurrencyFromCents(allocation?.cashCents ?? initialCapitalCents)}
                detail={formatPercentage(allocation?.cashPercentage ?? 100)}
              />
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]"
              role="progressbar"
              aria-label="Capital investido"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(
                allocation?.investedPercentage ?? 0,
                100,
              )}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-300 transition-[width]"
                style={{
                  width: `${Math.min(allocation?.investedPercentage ?? 0, 100)}%`,
                }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-slate-500">
              <span>
                {formatPercentage(allocation?.investedPercentage ?? 0)} investido
              </span>
              <span>
                {formatPercentage(allocation?.cashPercentage ?? 100)} disponível
              </span>
            </div>
          </div>
        </div>

        <section className="flex-1 py-6 sm:py-9">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
                CONSTRUÇÃO MANUAL DA CARTEIRA
              </div>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Distribua seu capital
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                Decida quanto alocar em cada investimento. Cada valor reduz o
                caixa disponível para as próximas escolhas.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0c1929]/75 px-4 py-3 text-xs text-slate-400">
              {investments.length}/{REQUIRED_TOTAL} investimentos selecionados
            </div>
          </div>

          {!canAllocate ? (
            <section className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.05] p-5 sm:p-7">
              <h2 className="text-base font-semibold text-amber-200">
                Não foi possível carregar sua seleção
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Configure seu perfil, capital e selecione os investimentos
                necessários antes de montar a carteira.
              </p>
              <Link
                href="/mercado"
                className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] transition hover:bg-emerald-300"
              >
                Voltar ao Mercado
              </Link>
            </section>
          ) : (
            <>
              <div className="mb-5 grid gap-3 sm:grid-cols-3">
                {allocation?.categories.map((category) => (
                  <div
                    key={category.id}
                    className="rounded-xl border border-white/[0.08] bg-[#0c1929]/75 p-4"
                  >
                    <div className="text-xs font-medium text-slate-400">
                      {category.name}
                    </div>
                    <div className="mt-1 text-lg font-semibold text-white">
                      {formatCurrencyFromCents(category.amountCents)}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {formatPercentage(category.percentage)} do capital inicial
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                <section
                  aria-label="Alocação por investimento"
                  className="grid gap-3 md:grid-cols-2"
                >
                  {allocation?.assets.map((asset) => {
                    const inputError = allocationErrors[asset.investment.id];
                    return (
                      <article
                        key={asset.investment.id}
                        className={`rounded-2xl border bg-[#0c1929]/85 p-4 sm:p-5 ${
                          inputError || asset.belowMinimum || asset.aboveMaximum
                            ? "border-amber-300/30"
                            : "border-white/[0.08]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold tracking-wide text-white">
                              {asset.investment.code}
                            </p>
                            <h2 className="mt-1 text-sm font-medium text-slate-200">
                              {asset.investment.name}
                            </h2>
                          </div>
                          <span className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.05] px-2 py-1 text-[10px] text-emerald-200">
                            {formatPercentage(asset.percentage)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <CategoryBadge>
                            {macroCategoryName(asset.investment.macroCategory)}
                          </CategoryBadge>
                          <CategoryBadge>{asset.investment.subcategory}</CategoryBadge>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <div className="text-slate-500">
                              {asset.minimumCents > 0
                                ? "Aplicação mínima"
                                : "Preço unitário"}
                            </div>
                            <div className="mt-1 font-medium text-slate-200">
                              {formatCurrencyFromCents(
                                asset.minimumCents ||
                                  Math.round(asset.investment.price * 100),
                              )}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-500">
                              Limite neste ativo
                            </div>
                            <div className="mt-1 font-medium text-slate-200">
                              {formatCurrencyFromCents(maximumPerAssetCents)}{" "}
                              <span className="text-slate-500">
                                ({maximumPercent}%)
                              </span>
                            </div>
                          </div>
                        </div>

                        <label
                          htmlFor={`allocation-${asset.investment.id}`}
                          className="mt-4 block text-xs font-medium text-slate-300"
                        >
                          Valor a investir
                        </label>
                        <div className="mt-1.5 flex items-center rounded-xl border border-white/10 bg-[#081321] focus-within:border-emerald-300/40 focus-within:ring-2 focus-within:ring-emerald-300/10">
                          <span className="pl-3 text-sm text-slate-500">R$</span>
                          <input
                            id={`allocation-${asset.investment.id}`}
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            value={
                              draft.investmentAllocations[asset.investment.id] ??
                              ""
                            }
                            onChange={(event) =>
                              updateAllocation(
                                asset.investment,
                                event.target.value,
                              )
                            }
                            aria-invalid={Boolean(
                              inputError ||
                                asset.belowMinimum ||
                                asset.aboveMaximum,
                            )}
                            aria-describedby={`allocation-help-${asset.investment.id}`}
                            className="w-full rounded-xl bg-transparent px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600"
                            placeholder="0,00"
                          />
                        </div>
                        <div
                          id={`allocation-help-${asset.investment.id}`}
                          aria-live="polite"
                          className="mt-2 min-h-4 text-[11px] leading-4 text-amber-200"
                        >
                          {inputError === "concentration" ? (
                            <>
                              Limite de concentração atingido. Para o seu perfil
                              neste desafio, este investimento pode representar
                              no máximo {maximumPercent}% do capital inicial.
                            </>
                          ) : inputError === "insufficient-capital" ? (
                            <>
                              Capital insuficiente. Você possui{" "}
                              {formatCurrencyFromCents(
                                Math.max(
                                  initialCapitalCents -
                                    (allocation?.investedCents ?? 0) +
                                    asset.amountCents,
                                  0,
                                ),
                              )}{" "}
                              disponíveis para novas alocações.
                            </>
                          ) : asset.belowMinimum ? (
                            `A aplicação mínima é ${formatCurrencyFromCents(asset.minimumCents)}.`
                          ) : asset.aboveMaximum ? (
                            `Limite de concentração: ${formatCurrencyFromCents(maximumPerAssetCents)} (${maximumPercent}% do capital inicial).`
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </section>

                <aside className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/85 p-4 sm:p-5 xl:sticky xl:top-40">
                  <h2 className="text-sm font-semibold text-white">
                    Resumo das decisões
                  </h2>
                  <div className="mt-4 space-y-3">
                    <SummaryRow
                      label="Capital inicial"
                      value={formatCurrencyFromCents(initialCapitalCents)}
                    />
                    <SummaryRow
                      label="Total investido"
                      value={formatCurrencyFromCents(allocation?.investedCents ?? 0)}
                      accent
                    />
                    <SummaryRow
                      label="Caixa disponível"
                      value={formatCurrencyFromCents(allocation?.cashCents ?? 0)}
                    />
                    <SummaryRow
                      label="Percentual em caixa"
                      value={formatPercentage(allocation?.cashPercentage ?? 0)}
                    />
                  </div>
                  <div className="mt-4 rounded-xl border border-sky-300/15 bg-sky-300/[0.04] p-3 text-xs leading-5 text-sky-200">
                    Você poderá utilizar seu caixa durante os eventos da
                    simulação.
                  </div>
                  <p className="mt-4 text-[11px] leading-5 text-slate-500">
                    O caixa continua fazendo parte do patrimônio total.
                  </p>
                  <button
                    type="button"
                    onClick={() => setReviewOpen(true)}
                    className="mt-5 min-h-11 w-full rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                  >
                    Revisar minha alocação
                  </button>
                </aside>
              </div>
            </>
          )}
        </section>

        <Footer note="Simulação 100% educacional com dados fictícios." />
      </div>

      {reviewOpen && allocation && (
        <AllocationReviewDialog
          allocation={allocation}
          onClose={() => setReviewOpen(false)}
          onStartSimulation={startSimulation}
        />
      )}
    </main>
  );
}

function CapitalMetric({
  label,
  value,
  detail,
  accent = false,
}: {
  label: string;
  value: string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-white/[0.06] bg-[#0c1929]/80 px-2.5 py-2 sm:px-4 sm:py-3">
      <div className="truncate text-[10px] text-slate-500 sm:text-xs">
        {label}
      </div>
      <div
        className={`mt-0.5 truncate text-xs font-semibold sm:text-base ${
          accent ? "text-emerald-300" : "text-white"
        }`}
      >
        {value}
      </div>
      <div className="mt-0.5 truncate text-[10px] text-slate-500 sm:text-xs">
        {detail}
      </div>
    </div>
  );
}

function CategoryBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] text-slate-400">
      {children}
    </span>
  );
}

function SummaryRow({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-slate-400">{label}</span>
      <span
        className={`font-semibold ${accent ? "text-emerald-300" : "text-slate-200"}`}
      >
        {value}
      </span>
    </div>
  );
}

function AllocationReviewDialog({
  allocation,
  onClose,
  onStartSimulation,
}: {
  allocation: PortfolioAllocationSummary;
  onClose: () => void;
  onStartSimulation: () => void;
}) {
  const missingAssets = allocation.assets.filter((asset) => asset.missing);
  const issues = [
    {
      label: "Os 12 investimentos possuem alocação maior que zero",
      passed:
        allocation.assets.length === REQUIRED_TOTAL &&
        !allocation.hasMissingAllocations,
    },
    {
      label: "Aplicações mínimas respeitadas",
      passed: !allocation.hasMinimumErrors,
    },
    {
      label: "Limite de concentração respeitado em cada ativo",
      passed: !allocation.hasConcentrationErrors,
    },
    {
      label: "Total investido não ultrapassa o capital inicial",
      passed: !allocation.hasInsufficientCapital,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="allocation-review-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
              REVISÃO DA CARTEIRA
            </p>
            <h2
              id="allocation-review-title"
              className="mt-1 text-lg font-semibold text-white sm:text-xl"
            >
              {allocation.complete
                ? "Carteira pronta para o desafio!"
                : "Revise sua alocação"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar revisão"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <ReviewMetric
            label="Capital inicial"
            value={formatCurrencyFromCents(allocation.initialCapitalCents)}
          />
          <ReviewMetric
            label="Total investido"
            value={formatCurrencyFromCents(allocation.investedCents)}
          />
          <ReviewMetric
            label={allocation.complete ? "Caixa reservado" : "Caixa disponível"}
            value={formatCurrencyFromCents(allocation.cashCents)}
          />
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {allocation.categories.map((category) => (
            <ReviewMetric
              key={category.id}
              label={category.name}
              value={`${formatCurrencyFromCents(category.amountCents)} · ${formatPercentage(category.percentage)}`}
            />
          ))}
          <ReviewMetric
            label="Caixa"
            value={`${formatCurrencyFromCents(allocation.cashCents)} · ${formatPercentage(allocation.cashPercentage)}`}
          />
        </div>
        {allocation.complete ? (
          <p className="mt-4 rounded-xl border border-sky-300/15 bg-sky-300/[0.04] p-3 text-xs leading-5 text-sky-200">
            A partir deste momento, preços, rendimentos e eventos econômicos
            poderão alterar o valor da sua carteira.
          </p>
        ) : (
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Revise os itens pendentes abaixo para confirmar a carteira.
          </p>
        )}

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {issues.map((issue) => (
            <div
              key={issue.label}
              className={`rounded-xl border px-3 py-2.5 text-xs ${
                issue.passed
                  ? "border-emerald-300/20 bg-emerald-300/[0.05] text-emerald-200"
                  : "border-amber-300/20 bg-amber-300/[0.04] text-amber-200"
              }`}
            >
              <span className="mr-2 font-semibold" aria-hidden="true">
                {issue.passed ? "✓" : "!"}
              </span>
              {issue.label}
            </div>
          ))}
        </div>

        {missingAssets.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3">
            <p className="text-xs font-semibold text-amber-200">
              Existem investimentos selecionados sem alocação:
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {missingAssets.map((asset) => (
                <li
                  key={asset.investment.id}
                  className="rounded-lg bg-[#081321] px-2.5 py-1.5 text-[11px] text-slate-300"
                >
                  {asset.investment.code} · {asset.investment.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {allocation.assets.some((asset) => asset.belowMinimum) && (
          <p className="mt-3 text-xs text-amber-200">
            Algumas alocações não atingem a aplicação mínima indicada no ativo.
          </p>
        )}
        {allocation.assets.some((asset) => asset.aboveMaximum) && (
          <p className="mt-3 text-xs text-amber-200">
            Limite de concentração atingido em um ou mais investimentos.
          </p>
        )}
        {allocation.hasInsufficientCapital && (
          <p className="mt-3 text-xs text-amber-200">
            Capital insuficiente: o total investido ultrapassa o capital inicial.
          </p>
        )}

        <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.02]">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-3 border-b border-white/[0.08] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:px-4">
            <span>Investimento</span>
            <span>Valor</span>
            <span>% carteira</span>
          </div>
          <ul className="divide-y divide-white/[0.06]">
            {allocation.assets.map((asset) => (
              <li
                key={asset.investment.id}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-3 py-2.5 text-xs sm:px-4"
              >
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-200">
                    {asset.investment.name}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-500">
                    {asset.investment.code}
                  </span>
                </span>
                <span className="text-slate-300">
                  {formatCurrencyFromCents(asset.amountCents)}
                </span>
                <span className="text-slate-300">
                  {formatPercentage(asset.percentage)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.04]"
          >
            Continuar editando
          </button>
          <button
            type="button"
            onClick={onStartSimulation}
            disabled={!allocation.complete}
            className="min-h-10 rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:hover:bg-slate-700"
          >
            Iniciar simulação
          </button>
        </div>
      </section>
    </div>
  );
}

function ReviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#081321]/70 p-3">
      <div className="text-[10px] text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

function macroCategoryName(
  id: Investment["macroCategory"],
): string {
  return (
    INVESTMENT_MACRO_CATEGORIES.find((category) => category.id === id)?.name ??
    id
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
      <path
        d="m5 5 10 10M15 5 5 15"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
