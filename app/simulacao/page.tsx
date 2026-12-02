"use client";

import Link from "next/link";
import { useMemo } from "react";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  advanceSimulation,
  getLargestPeriodContributions,
  SIMULATION_PERIODS,
  type SimulationSnapshot,
} from "../lib/simulationEngine";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";

export default function SimulationPage() {
  const { draft, setDraft } = useChallengeDraft();
  const simulation = draft.simulationState;
  const investments = useMemo(
    () =>
      draft.selectedInvestmentIds.flatMap((id) => {
        const investment = INVESTMENTS.find((item) => item.id === id);
        return investment ? [investment] : [];
      }),
    [draft.selectedInvestmentIds],
  );
  const snapshot = simulation?.history.at(-1);
  const previousSnapshot =
    simulation && simulation.history.length > 1
      ? simulation.history[simulation.history.length - 2]
      : null;
  const contributionLeaders =
    snapshot && snapshot.periodIndex > 0
      ? getLargestPeriodContributions(snapshot, investments)
      : null;

  function advanceTime() {
    if (!simulation || !draft.simulationState) return;
    const result = advanceSimulation(simulation, investments);
    setDraft((current) => ({ ...current, simulationState: result.state }));
  }

  if (!simulation || !snapshot) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center sm:p-9">
          <p className="text-xs font-semibold tracking-[0.18em] text-emerald-300">
            INVESTLAB
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-white">
            Sua simulação ainda não foi iniciada
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Volte à carteira e inicie a jornada para acompanhar a evolução dos
            investimentos selecionados.
          </p>
          <Link
            href="/carteira"
            className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300"
          >
            Voltar à carteira
          </Link>
        </div>
      </main>
    );
  }

  const isComplete = snapshot.periodIndex >= SIMULATION_PERIODS.length - 1;
  const variationColor =
    snapshot.variationCents >= 0 ? "text-emerald-300" : "text-rose-300";
  const totalChangePercent =
    simulation.initialCapitalCents > 0
      ? ((snapshot.portfolioValueCents - simulation.initialCapitalCents) /
          simulation.initialCapitalCents) *
        100
      : 0;

  return (
    <main className="min-h-screen bg-[#07111f] px-4 pb-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="flex items-center justify-between border-b border-white/[0.08] py-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-white">
            Invest<span className="text-emerald-300">Lab</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:inline">
              {draft.name ? `Participante: ${draft.name}` : "Sua jornada"}
            </span>
            <ThemeToggle />
          </div>
        </header>

        <section className="pt-6 sm:pt-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-300">
                SIMULAÇÃO EDUCACIONAL
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Acompanhe sua jornada
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Observe como os investimentos e o caixa evoluem a cada período.
                Os cenários são fictícios e reproduzíveis.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/carteira"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-4 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.04]"
              >
                Voltar à carteira
              </Link>
              <button
                type="button"
                onClick={advanceTime}
                disabled={isComplete}
                className="min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {snapshot.periodIndex === 0
                  ? "Começar jornada"
                  : isComplete
                    ? "Jornada concluída"
                    : "Avançar no tempo"}
              </button>
            </div>
          </div>

          <Timeline currentPeriodIndex={snapshot.periodIndex} />

          <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-300/[0.12] to-[#0c1929] p-4 sm:col-span-2 xl:col-span-1">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-emerald-200">
                PATRIMÔNIO ATUAL
              </p>
              <p
                key={`${snapshot.periodIndex}-${snapshot.portfolioValueCents}`}
                className="mt-2 animate-[pulse_700ms_ease-out] text-2xl font-bold tracking-tight text-white"
              >
                {formatCurrencyFromCents(snapshot.portfolioValueCents)}
              </p>
              <p className={`mt-1 text-xs font-semibold ${variationColor}`}>
                {snapshot.periodIndex === 0
                  ? "0,0%"
                  : `${totalChangePercent >= 0 ? "+" : ""}${formatPercentage(totalChangePercent)} desde o início`}
              </p>
            </div>
            <MetricCard
              label="Valor investido"
              value={formatCurrencyFromCents(snapshot.investedValueCents)}
              detail={`${formatPercentage(
                simulation.initialCapitalCents
                  ? (snapshot.investedValueCents /
                      simulation.initialCapitalCents) *
                      100
                  : 0,
              )} do capital inicial`}
            />
            <MetricCard
              label="Caixa disponível"
              value={formatCurrencyFromCents(snapshot.cashCents)}
              detail={`${formatPercentage(
                simulation.initialCapitalCents
                  ? (snapshot.cashCents / simulation.initialCapitalCents) * 100
                  : 0,
              )} do capital inicial`}
            />
            <MetricCard
              label="Rendimentos recebidos"
              value={formatCurrencyFromCents(snapshot.cumulativeIncomeCents)}
              detail={`Neste período: ${formatCurrencyFromCents(snapshot.incomeReceivedCents)}`}
            />
            <MetricCard
              label="Dividendos e aluguéis"
              value={formatCurrencyFromCents(snapshot.cumulativeDividendCents)}
              detail={`Neste período: ${formatCurrencyFromCents(snapshot.dividendReceivedCents)}`}
            />
          </section>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0c1929]/80 px-4 py-3">
            <span className="text-xs text-slate-400">Período atual</span>
            <span className="text-sm font-semibold text-white">
              {snapshot.periodLabel}
            </span>
          </div>

          {previousSnapshot && (
            <PeriodSummary
              snapshot={snapshot}
              previousSnapshot={previousSnapshot}
              leaders={contributionLeaders}
            />
          )}

          <section className="mt-6">
            <SectionHeading
              eyebrow="VISÃO DA CARTEIRA"
              title="Evolução por macrocategoria"
              description="Valores atuais e variação desde o período anterior."
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {snapshot.categories.map((category, index) => (
                <CategoryCard
                  key={category.id}
                  name={category.name}
                  valueCents={category.valueCents}
                  changePercent={category.changePercent}
                  totalCents={snapshot.portfolioValueCents}
                  color={["bg-sky-400", "bg-violet-400", "bg-amber-400"][index]}
                  showChange={snapshot.periodIndex > 0}
                />
              ))}
              <CategoryCard
                name="Caixa"
                valueCents={snapshot.cashCents}
                totalCents={snapshot.portfolioValueCents}
                color="bg-emerald-400"
              />
            </div>
          </section>

          <section className="mt-8">
            <SectionHeading
              eyebrow="DETALHAMENTO"
              title="Evolução dos investimentos"
              description="Acompanhe o valor inicial, o valor atual e os rendimentos acumulados de cada posição."
            />
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1929]/70">
              <div className="hidden grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(110px,1fr))] gap-3 border-b border-white/[0.08] px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500 md:grid">
                <span>Investimento</span>
                <span>Valor inicial</span>
                <span>Valor atual</span>
                <span>Rentabilidade</span>
                <span>Rendimentos</span>
              </div>
              <ul className="divide-y divide-white/[0.06]">
                {investments.map((investment) => {
                  const initialCents =
                    simulation.initialAllocationsCents[investment.id] ?? 0;
                  const asset = snapshot.assets.find(
                    (item) => item.investmentId === investment.id,
                  );
                  const valueCents = asset?.valueCents ?? 0;
                  const returnPercent =
                    initialCents > 0
                      ? ((valueCents +
                          (simulation.reinvestDividend
                            ? 0
                            : (asset?.cumulativeIncomeCents ?? 0)) -
                          initialCents) /
                          initialCents) *
                        100
                      : 0;
                  return (
                    <InvestmentRow
                      key={investment.id}
                      name={investment.name}
                      code={investment.code}
                      initialCents={initialCents}
                      valueCents={valueCents}
                      returnPercent={returnPercent}
                      incomeCents={asset?.cumulativeIncomeCents ?? 0}
                    />
                  );
                })}
              </ul>
            </div>
          </section>

          <footer className="mt-8 border-t border-white/[0.08] py-5 text-center text-[11px] leading-5 text-slate-500">
            Simulação 100% educacional com dados fictícios. Os resultados não
            representam garantia de desempenho futuro.
          </footer>
        </section>
      </div>
    </main>
  );
}

function Timeline({ currentPeriodIndex }: { currentPeriodIndex: number }) {
  return (
    <ol
      aria-label="Linha do tempo da simulação"
      className="mt-7 grid grid-cols-4 gap-y-4 sm:grid-cols-7"
    >
      {SIMULATION_PERIODS.map((period, index) => {
        const isCurrent = period.index === currentPeriodIndex;
        const isComplete = period.index < currentPeriodIndex;
        return (
          <li key={period.index} className="relative flex flex-col items-center">
            {index < SIMULATION_PERIODS.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 top-3 hidden h-px w-full sm:block ${
                  isComplete ? "bg-emerald-300/60" : "bg-white/10"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex size-6 items-center justify-center rounded-full border text-[9px] font-bold ${
                isCurrent
                  ? "border-emerald-300 bg-emerald-300 text-[#07111f]"
                  : isComplete
                    ? "border-emerald-300/50 bg-emerald-300/15 text-emerald-200"
                    : "border-white/15 bg-[#0c1929] text-slate-500"
              }`}
            >
              {isComplete ? "✓" : index + 1}
            </span>
            <span
              className={`mt-2 text-center text-[10px] ${
                isCurrent ? "font-semibold text-emerald-200" : "text-slate-500"
              }`}
            >
              {period.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0c1929]/80 p-4">
      <p className="text-[10px] font-medium text-slate-500">{label}</p>
      <p className="mt-2 truncate text-lg font-semibold text-white">{value}</p>
      <p className="mt-1 truncate text-[10px] text-slate-500">{detail}</p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
      <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
    </div>
  );
}

function CategoryCard({
  name,
  valueCents,
  totalCents,
  color,
  changePercent,
  showChange = false,
}: {
  name: string;
  valueCents: number;
  totalCents: number;
  color: string;
  changePercent?: number;
  showChange?: boolean;
}) {
  const percentage = totalCents > 0 ? (valueCents / totalCents) * 100 : 0;
  const changeColor =
    (changePercent ?? 0) >= 0 ? "text-emerald-300" : "text-rose-300";
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/80 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-300">{name}</p>
        <span className={`size-2 rounded-full ${color}`} />
      </div>
      <p className="mt-3 text-base font-semibold text-white">
        {formatCurrencyFromCents(valueCents)}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[10px]">
        <span className="text-slate-500">{formatPercentage(percentage)}</span>
        {showChange && changePercent !== undefined ? (
          <span className={changeColor}>
            {changePercent >= 0 ? "+" : ""}
            {formatPercentage(changePercent)}
          </span>
        ) : (
          <span className="text-slate-500">do patrimônio</span>
        )}
      </div>
    </div>
  );
}

function InvestmentRow({
  name,
  code,
  initialCents,
  valueCents,
  returnPercent,
  incomeCents,
}: {
  name: string;
  code: string;
  initialCents: number;
  valueCents: number;
  returnPercent: number;
  incomeCents: number;
}) {
  return (
    <li className="grid gap-3 px-4 py-3 md:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(110px,1fr))] md:items-center">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-slate-200">{name}</p>
        <p className="mt-1 text-[10px] text-slate-500">{code}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 md:hidden">
          <CompactValue
            label="Valor inicial"
            value={formatCurrencyFromCents(initialCents)}
          />
          <CompactValue
            label="Valor atual"
            value={formatCurrencyFromCents(valueCents)}
          />
          <CompactValue
            label="Rentabilidade"
            value={`${returnPercent >= 0 ? "+" : ""}${formatPercentage(returnPercent)}`}
            positive={returnPercent >= 0}
          />
          <CompactValue
            label="Rendimentos recebidos"
            value={formatCurrencyFromCents(incomeCents)}
          />
        </div>
      </div>
      <p className="hidden text-xs text-slate-400 md:block">
        {formatCurrencyFromCents(initialCents)}
      </p>
      <p className="hidden text-xs font-semibold text-white md:block">
        {formatCurrencyFromCents(valueCents)}
      </p>
      <p
        className={`hidden text-xs font-semibold md:block ${
          returnPercent >= 0 ? "text-emerald-300" : "text-rose-300"
        }`}
      >
        {returnPercent >= 0 ? "+" : ""}
        {formatPercentage(returnPercent)}
      </p>
      <p className="hidden text-xs text-slate-400 md:block">
        {formatCurrencyFromCents(incomeCents)}
      </p>
    </li>
  );
}

function CompactValue({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div>
      <p className="text-[9px] text-slate-500">{label}</p>
      <p
        className={`mt-1 text-[11px] font-medium ${
          positive === undefined
            ? "text-slate-300"
            : positive
              ? "text-emerald-300"
              : "text-rose-300"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function PeriodSummary({
  snapshot,
  previousSnapshot,
  leaders,
}: {
  snapshot: SimulationSnapshot;
  previousSnapshot: SimulationSnapshot;
  leaders: NonNullable<ReturnType<typeof getLargestPeriodContributions>> | null;
}) {
  const resultColor =
    snapshot.variationCents >= 0 ? "text-emerald-300" : "text-rose-300";
  return (
    <section className="mt-5 rounded-2xl border border-sky-300/15 bg-sky-300/[0.04] p-4 sm:p-5">
      <div>
        <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-200">
          RESUMO DO PERÍODO
        </p>
        <h2 className="mt-1 text-base font-semibold text-white">
          Veja como cada parte da sua carteira se comportou.
        </h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryValue
          label="Patrimônio anterior"
          value={formatCurrencyFromCents(previousSnapshot.portfolioValueCents)}
        />
        <SummaryValue
          label="Patrimônio atual"
          value={formatCurrencyFromCents(snapshot.portfolioValueCents)}
        />
        <SummaryValue
          label="Resultado do período"
          value={`${snapshot.variationCents >= 0 ? "+" : ""}${formatCurrencyFromCents(snapshot.variationCents)}`}
          detail={`${snapshot.variationPercent >= 0 ? "+" : ""}${formatPercentage(snapshot.variationPercent)}`}
          valueClass={resultColor}
        />
        <SummaryValue
          label="Rendimentos recebidos"
          value={formatCurrencyFromCents(snapshot.incomeReceivedCents)}
        />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <SummaryValue
          label="Maior contribuição positiva neste período"
          value={
            leaders?.positive
              ? `${leaders.positive.investment.name} · ${formatCurrencyFromCents(leaders.positive.valueCents)}`
              : "Sem contribuição positiva"
          }
          valueClass="text-emerald-300"
        />
        <SummaryValue
          label="Maior impacto negativo neste período"
          value={
            leaders?.negative
              ? `${leaders.negative.investment.name} · ${formatCurrencyFromCents(leaders.negative.valueCents)}`
              : "Sem impacto negativo"
          }
          valueClass="text-rose-300"
        />
      </div>
    </section>
  );
}

function SummaryValue({
  label,
  value,
  detail,
  valueClass = "text-white",
}: {
  label: string;
  value: string;
  detail?: string;
  valueClass?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.07] bg-[#081321]/50 p-3">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className={`mt-1 break-words text-xs font-semibold ${valueClass}`}>
        {value}
      </p>
      {detail && <p className="mt-1 text-[10px] text-slate-400">{detail}</p>}
    </div>
  );
}
