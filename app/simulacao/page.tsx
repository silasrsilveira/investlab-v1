"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import EconomicNewsArticle from "../components/EconomicNewsArticle";
import Footer from "../components/Footer";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  advanceSimulation,
  applyReinvestment,
  getLargestPeriodContributions,
  getPortfolioInvestments,
  SIMULATION_PERIODS,
  type ReinvestmentInput,
  type SimulationSnapshot,
} from "../lib/simulationEngine";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";
import { isInvestmentProfile, INVESTMENT_PROFILE_RULES } from "../lib/investment-categories";
import type { Investment } from "../types/investment";
import type { MarketEvent } from "../types/event";
import type { TradeOrder } from "../lib/tradingEngine";
import type { InvestorDecision } from "../types/decision";
import { createPeriodEvent } from "../lib/eventEngine";
import { executeTradingDecision } from "../lib/tradingEngine";

export default function SimulationPage() {
  const { draft, setDraft } = useChallengeDraft();
  const router = useRouter();
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const simulation = draft.simulationState;
  const investments = useMemo(
    () => {
      const trackedIds = new Set(
        simulation?.history.at(-1)?.assets.map((asset) => asset.investmentId) ??
          draft.selectedInvestmentIds,
      );
      return INVESTMENTS.filter((investment) => trackedIds.has(investment.id));
    },
    [draft.selectedInvestmentIds, simulation],
  );
  const portfolioInvestments = useMemo(
    () =>
      getPortfolioInvestments(
        simulation,
        investments,
        draft.selectedInvestmentIds,
      ),
    [draft.selectedInvestmentIds, investments, simulation],
  );
  const snapshot = simulation?.history.at(-1);
  const previousSnapshot =
    simulation && simulation.history.length > 1
      ? simulation.history[simulation.history.length - 2]
      : null;
  const contributionLeaders =
    snapshot && snapshot.periodIndex > 0
      ? getLargestPeriodContributions(snapshot, portfolioInvestments)
      : null;

  function advanceTime() {
    if (!simulation || !draft.simulationState) return;
    if (simulation.pendingEvent) return;
    if (simulation.confirmedEvent) {
      const result = advanceSimulation(simulation, investments);
      setDraft((current) => ({
        ...current,
        simulationState: {
          ...result.state,
          pendingEvent: null,
          confirmedEvent: null,
        },
      }));
      return;
    }

    const event = createPeriodEvent(
      simulation.seed,
      simulation.currentPeriodIndex + 1,
    );
    if (!event) return;
    setDraft((current) => {
      const currentSimulation = current.simulationState;
      if (
        !currentSimulation ||
        currentSimulation.seed !== simulation.seed ||
        currentSimulation.currentPeriodIndex !== simulation.currentPeriodIndex ||
        currentSimulation.pendingEvent ||
        currentSimulation.confirmedEvent
      ) {
        return current;
      }
      return {
        ...current,
        simulationState: {
          ...currentSimulation,
          pendingEvent: event,
        },
      };
    });
  }

  if (!simulation || !snapshot) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl">
          <header className="mb-8 flex justify-center">
            <BrandLogo />
          </header>
          <div className="rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center sm:p-9">
            <h1 className="text-2xl font-semibold text-white">
              Sua simulação ainda não foi iniciada
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Volte ao mercado e inicie a jornada para acompanhar a evolução dos
              investimentos selecionados.
            </p>
            <Link
              href="/mercado"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300"
            >
              Voltar ao mercado
            </Link>
          </div>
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
          <BrandLogo />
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
                href="/mercado"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-4 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.04]"
              >
                Voltar ao mercado
              </Link>
              <Link
                href="/home-broker"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sky-300/20 px-4 text-sm font-semibold text-sky-200 transition hover:bg-sky-300/[0.05]"
              >
                Abrir Home Broker
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (isComplete) {
                    router.push(
                      draft.finalQuizScore === null
                        ? "/quiz/final"
                        : "/resultado",
                    );
                  } else {
                    advanceTime();
                  }
                }}
                disabled={Boolean(simulation.pendingEvent)}
                className="min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {snapshot.periodIndex === 0
                  ? simulation.confirmedEvent
                    ? "Avançar e ver resultado"
                    : "Começar jornada"
                  : isComplete
                    ? "Ver resultado da minha jornada"
                    : simulation.confirmedEvent
                      ? "Avançar e ver resultado"
                      : "Avançar no tempo"}
              </button>
            </div>
          </div>

          <Timeline currentPeriodIndex={snapshot.periodIndex} />

          {snapshot.periodIndex > 0 &&
            !simulation.pendingEvent &&
            !simulation.confirmedEvent && (
            <section className="mt-6" aria-label="Notícia e aprendizado da rodada">
              {simulation.lastEvent ? (
                <div className="space-y-3">
                  <EconomicNewsArticle
                    event={simulation.lastEvent}
                    showEducationalNote
                  />
                  <div className="rounded-xl border border-white/[0.08] bg-[#0c1929]/60 p-4">
                    <p className="text-[10px] font-semibold tracking-wide text-emerald-200">
                      FEEDBACK DA RODADA
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-300">
                      Após a decisão e o avanço do período, a carteira variou{" "}
                      <span
                        className={
                          snapshot.variationPercent >= 0
                            ? "font-semibold text-emerald-300"
                            : "font-semibold text-rose-300"
                        }
                      >
                        {snapshot.variationPercent >= 0 ? "+" : ""}
                        {formatPercentage(snapshot.variationPercent)}
                      </span>
                      . Uma notícia pode afetar ativos de maneiras diferentes;
                      compare o contexto com a composição da carteira sem
                      presumir que o mesmo movimento se repetirá.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-wide text-sky-200">
                    LEITURA DA RODADA · SEM MANCHETE SURPRESA
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Mesmo sem um evento extraordinário, preços e rendimentos
                    podem variar com as condições do mercado. Nesta rodada, a
                    carteira variou{" "}
                    <span
                      className={
                        snapshot.variationPercent >= 0
                          ? "font-semibold text-emerald-300"
                          : "font-semibold text-rose-300"
                      }
                    >
                      {snapshot.variationPercent >= 0 ? "+" : ""}
                      {formatPercentage(snapshot.variationPercent)}
                    </span>
                    . Observe o período e a composição antes de tirar conclusões
                    sobre um único resultado.
                  </p>
                </div>
              )}
            </section>
          )}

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

          <IncomeCenter
            snapshot={snapshot}
            onOpen={() => setIncomeModalOpen(true)}
          />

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
                {portfolioInvestments.map((investment) => {
                  const initialCents =
                    simulation.initialAllocationsCents[investment.id] ?? 0;
                  const asset = snapshot.assets.find(
                    (item) => item.investmentId === investment.id,
                  );
                  const valueCents = asset?.valueCents ?? 0;
                  const returnPercent =
                    (() => {
                      const netCostCents =
                        (asset?.costBasisCents ?? initialCents) -
                        (asset?.withdrawalsCents ?? 0);
                      const nonReinvestedIncomeCents =
                        (asset?.cumulativeIncomeCents ?? 0) -
                        (asset?.reinvestedIncomeCents ?? 0);
                      return netCostCents > 0
                        ? ((valueCents +
                            nonReinvestedIncomeCents -
                            netCostCents) /
                            netCostCents) *
                          100
                        : 0;
                    })();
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

          <InvestorJournal decisions={simulation.investorDecisions ?? []} />

          <Footer
            className="mt-8"
            note="Simulação 100% educacional com dados fictícios. Os resultados não representam garantia de desempenho futuro."
          />
        </section>
      </div>
      {simulation.pendingEvent && (
        <EventDecisionModal
          event={simulation.pendingEvent}
          snapshot={snapshot}
          investments={portfolioInvestments}
          profile={isInvestmentProfile(draft.profile) ? draft.profile : null}
          onConfirm={(type, buys, sells, justification) => {
            if (!simulation.pendingEvent || simulation.confirmedEvent) {
              return "Esta decisão já foi registrada.";
            }
            const maximumPercent =
              draft.profile && isInvestmentProfile(draft.profile)
                ? INVESTMENT_PROFILE_RULES[draft.profile].maxAssetConcentrationPercent
                : 20;
            const result = executeTradingDecision(
              simulation,
              portfolioInvestments,
              type,
              buys,
              sells,
              justification,
              simulation.pendingEvent,
              maximumPercent,
            );
            if (result.error) return result.error;
            setDraft((current) => ({
              ...current,
              simulationState: {
                ...result.state,
                lastEvent: simulation.pendingEvent,
                confirmedEvent: simulation.pendingEvent,
              },
            }));
            return null;
          }}
        />
      )}
      {incomeModalOpen && (
        <ReinvestmentModal
          snapshot={snapshot}
          investments={portfolioInvestments}
          profile={isInvestmentProfile(draft.profile) ? draft.profile : null}
          onClose={() => setIncomeModalOpen(false)}
          onConfirm={(input) => {
            if (!simulation) {
              return { state: null, error: "A simulação não está disponível." };
            }
            const profileMaximumPercent = draft.profile && isInvestmentProfile(draft.profile)
              ? INVESTMENT_PROFILE_RULES[draft.profile].maxAssetConcentrationPercent
              : 20;
            const result = applyReinvestment(simulation, {
              ...input,
              profileMaximumPercent,
              investments: portfolioInvestments,
            });
            if (result.error) return result;
            setDraft((current) => ({
              ...current,
              simulationState: result.state,
            }));
            setIncomeModalOpen(false);
            return result;
          }}
        />
      )}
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

function EventDecisionModal({
  event,
  snapshot,
  investments,
  profile,
  onConfirm,
}: {
  event: MarketEvent;
  snapshot: SimulationSnapshot;
  investments: Investment[];
  profile: "conservador" | "moderado" | "arrojado" | null;
  onConfirm: (
    type: "BUY" | "SELL" | "HOLD" | "REBALANCE",
    buys: TradeOrder[],
    sells: TradeOrder[],
    justification: string,
  ) => string | null;
}) {
  void profile;
  const [type, setType] = useState<"BUY" | "SELL" | "HOLD" | "REBALANCE">("HOLD");
  const [buyId, setBuyId] = useState(investments[0]?.id ?? "");
  const [sellId, setSellId] = useState(investments[0]?.id ?? "");
  const [buyQuantity, setBuyQuantity] = useState("");
  const [buyAmount, setBuyAmount] = useState("");
  const [sellQuantity, setSellQuantity] = useState("");
  const [sellAmount, setSellAmount] = useState("");
  const [justification, setJustification] = useState("");
  const [error, setError] = useState<string | null>(null);

  const totalPurchasingPower =
    snapshot.cashCents + (snapshot.availableIncomeCents ?? 0);

  function confirm() {
    const buyInvestment = investments.find((item) => item.id === buyId);
    const sellInvestment = investments.find((item) => item.id === sellId);
    const buys: TradeOrder[] =
      type === "BUY" || type === "REBALANCE"
        ? buyInvestment
          ? [{
              investmentId: buyId,
              quantity: Number(buyQuantity) || 0,
              amountCents: Math.round(
                (Number(buyAmount.replace(",", ".")) || 0) * 100,
              ),
            }]
          : []
        : [];
    const sells: TradeOrder[] =
      type === "SELL" || type === "REBALANCE"
        ? sellInvestment
          ? [{
              investmentId: sellId,
              quantity: Number(sellQuantity) || 0,
              amountCents: Math.round(
                (Number(sellAmount.replace(",", ".")) || 0) * 100,
              ),
            }]
          : []
        : [];
    const resultError = onConfirm(type, buys, sells, justification);
    setError(resultError);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/85 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-title"
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <p className="mb-4 text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
          NOTÍCIAS DA ECONOMIA FICTÍCIA
        </p>
        <div id="event-title">
          <EconomicNewsArticle event={event} />
        </div>

        <div className="mt-5 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-3">
          <p className="text-[10px] font-semibold text-emerald-200">
            SALDO DISPONÍVEL PARA COMPRAS
          </p>
          <p className="mt-1 text-lg font-semibold text-white">
            {formatCurrencyFromCents(totalPurchasingPower)}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Inclui caixa e rendimentos disponíveis. O resultado desta rodada
            aparece após confirmar a decisão e avançar.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(["HOLD", "BUY", "SELL", "REBALANCE"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setType(option)}
              className={`min-h-11 rounded-xl border px-3 text-xs font-semibold ${
                type === option
                  ? "border-emerald-300/40 bg-emerald-300/10 text-emerald-200"
                  : "border-white/[0.08] text-slate-300"
              }`}
            >
              {option === "HOLD"
                ? "Manter"
                : option === "BUY"
                  ? "Comprar"
                  : option === "SELL"
                    ? "Vender"
                    : "Rebalancear"}
            </button>
          ))}
        </div>

        {(type === "BUY" || type === "REBALANCE") && (
          <TradeFields
            title="Compra"
            investmentId={buyId}
            setInvestmentId={setBuyId}
            investments={investments}
            snapshot={snapshot}
            quantity={buyQuantity}
            setQuantity={setBuyQuantity}
            amount={buyAmount}
            setAmount={setBuyAmount}
            availableCents={totalPurchasingPower}
            isBuy
          />
        )}
        {(type === "SELL" || type === "REBALANCE") && (
          <TradeFields
            title="Venda"
            investmentId={sellId}
            setInvestmentId={setSellId}
            investments={investments}
            snapshot={snapshot}
            quantity={sellQuantity}
            setQuantity={setSellQuantity}
            amount={sellAmount}
            setAmount={setSellAmount}
            isBuy={false}
          />
        )}

        <label className="mt-5 block text-xs font-medium text-slate-300">
          Por que você tomou essa decisão?
          <textarea
            value={justification}
            onChange={(event) => setJustification(event.target.value)}
            minLength={20}
            maxLength={280}
            rows={3}
            placeholder="Resuma sua estratégia em 20 a 280 caracteres..."
            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#081321] px-3 py-3 text-sm text-white outline-none"
          />
          <span className="mt-1 block text-[10px] text-slate-500">
            {justification.trim().length}/280 caracteres · mínimo de 20
          </span>
        </label>

        {error && (
          <p className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3 text-xs text-amber-200">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={confirm}
            disabled={justification.trim().length < 20}
            className="min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            Confirmar decisão
          </button>
        </div>
      </section>
    </div>
  );
}

function TradeFields({
  title,
  investmentId,
  setInvestmentId,
  investments,
  snapshot,
  quantity,
  setQuantity,
  amount,
  setAmount,
  availableCents,
  isBuy,
}: {
  title: string;
  investmentId: string;
  setInvestmentId: (value: string) => void;
  investments: Investment[];
  snapshot: SimulationSnapshot;
  quantity: string;
  setQuantity: (value: string) => void;
  amount: string;
  setAmount: (value: string) => void;
  availableCents?: number;
  isBuy: boolean;
}) {
  const investment = investments.find((item) => item.id === investmentId);
  const asset = snapshot.assets.find((item) => item.investmentId === investmentId);
  const unitAsset =
    investment &&
    ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
      investment.subcategory,
    );
  const priceCents = asset?.simulatedPriceCents ?? 0;
  return (
    <div className="mt-4 rounded-xl border border-white/[0.08] p-4">
      <p className="text-xs font-semibold text-slate-200">{title}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-[10px] text-slate-500">
          Ativo
          <select
            value={investmentId}
            onChange={(event) => setInvestmentId(event.target.value)}
            className="mt-2 w-full rounded-lg border border-white/10 bg-[#081321] px-3 py-2.5 text-xs text-white"
          >
            {investments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.code} · {item.name}
              </option>
            ))}
          </select>
        </label>
        {unitAsset ? (
          <label className="text-[10px] text-slate-500">
            Quantidade
            <input
              type="number"
              min="0"
              step={investment?.subcategory === "Criptomoedas" ? "0.0001" : "1"}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#081321] px-3 py-2.5 text-xs text-white"
            />
          </label>
        ) : (
          <label className="text-[10px] text-slate-500">
            Valor em reais
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#081321] px-3 py-2.5 text-xs text-white"
            />
          </label>
        )}
      </div>
      {investment && (
        <p className="mt-3 text-[10px] text-slate-500">
          Preço atual: {formatCurrencyFromCents(priceCents)}
          {isBuy && availableCents !== undefined
            ? ` · Caixa e rendimentos disponíveis: ${formatCurrencyFromCents(availableCents)}`
            : asset
              ? ` · Quantidade atual: ${asset.units}`
              : ""}
        </p>
      )}
    </div>
  );
}

function IncomeCenter({
  snapshot,
  onOpen,
}: {
  snapshot: SimulationSnapshot;
  onOpen: () => void;
}) {
  const availableCents = snapshot.availableIncomeCents ?? 0;
  return (
    <section className="mt-5 rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.04] p-4 sm:flex sm:items-center sm:justify-between sm:gap-5">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
          RENDIMENTOS DISPONÍVEIS
        </p>
        <p className="mt-1 text-xl font-semibold text-white">
          {formatCurrencyFromCents(availableCents)}
        </p>
        {availableCents > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {snapshot.incomeOrigins.map((origin) => (
              <span
                key={`${origin.investmentId}-${origin.periodLabel}`}
                className="rounded-lg border border-white/[0.08] bg-[#081321]/60 px-2 py-1 text-[10px] text-slate-300"
              >
                {origin.investmentCode} · {origin.type} · {formatCurrencyFromCents(origin.amountCents)}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-400">
            Os próximos rendimentos serão apresentados aqui.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onOpen}
        disabled={availableCents <= 0}
        className="mt-4 min-h-11 w-full rounded-xl border border-emerald-300/30 px-4 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-300/10 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-slate-500 sm:mt-0 sm:w-auto"
      >
        Decidir destino dos rendimentos
      </button>
    </section>
  );
}

function ReinvestmentModal({
  snapshot,
  investments,
  profile,
  onClose,
  onConfirm,
}: {
  snapshot: SimulationSnapshot;
  investments: Investment[];
  profile: "conservador" | "moderado" | "arrojado" | null;
  onClose: () => void;
  onConfirm: (
    input: Omit<ReinvestmentInput, "profileMaximumPercent" | "investments">,
  ) => { state: unknown; error: string | null };
}) {
  void profile;
  const availableCents = snapshot.availableIncomeCents ?? 0;
  const [mode, setMode] = useState<"cash" | "full" | "partial">("cash");
  const [partialCents, setPartialCents] = useState(0);
  const [destinations, setDestinations] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  const reinvestedCents =
    mode === "full"
      ? availableCents
      : mode === "partial"
        ? partialCents
        : 0;
  const destinationTotal = Object.values(destinations).reduce(
    (total, amount) => total + amount,
    0,
  );

  function setDestination(investmentId: string, value: string) {
    const cleaned = value.replace(/[^\d]/g, "");
    setDestinations((current) => ({
      ...current,
      [investmentId]: Math.max(0, Number(cleaned) * 100),
    }));
  }

  function confirm() {
    const inputDestinations =
      mode === "cash"
        ? []
        : Object.entries(destinations)
            .filter(([, amount]) => amount > 0)
            .map(([investmentId, amountCents]) => ({
              investmentId,
              amountCents,
            }));
    const result = onConfirm({
      mode,
      partialReinvestCents: partialCents,
      destinations: inputDestinations,
    });
    if (result.error) setError(result.error);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="reinvestment-title"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
              RENDIMENTOS DISPONÍVEIS
            </p>
            <h2 id="reinvestment-title" className="mt-1 text-lg font-semibold text-white">
              Decidir destino dos rendimentos
            </h2>
          </div>
          <button type="button" onClick={onClose} className="size-9 rounded-lg border border-white/10 text-slate-400">
            ×
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#081321]/70 p-4">
          <p className="text-[10px] text-slate-500">Valor disponível</p>
          <p className="mt-1 text-xl font-semibold text-white">
            {formatCurrencyFromCents(availableCents)}
          </p>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {([
            ["cash", "Manter em caixa"],
            ["full", "Reinvestir"],
            ["partial", "Reinvestir parcialmente"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value)}
              className={`min-h-12 rounded-xl border px-3 text-xs font-semibold ${
                mode === value
                  ? "border-emerald-300/40 bg-emerald-300/10 text-emerald-200"
                  : "border-white/[0.08] text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "partial" && (
          <label className="mt-4 block text-xs text-slate-400">
            Valor a reinvestir
            <input
              type="number"
              min="0"
              max={availableCents / 100}
              step="0.01"
              value={partialCents / 100 || ""}
              onChange={(event) =>
                setPartialCents(
                  Math.round(Math.max(0, Number(event.target.value) || 0) * 100),
                )
              }
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#081321] px-3 py-3 text-sm text-white outline-none"
            />
          </label>
        )}

        {mode !== "cash" && (
          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-200">Destino dos investimentos</p>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {investments.map((investment) => {
                const asset = snapshot.assets.find((item) => item.investmentId === investment.id);
                const currentCents = asset?.valueCents ?? 0;
                const percent = snapshot.portfolioValueCents > 0
                  ? (currentCents / snapshot.portfolioValueCents) * 100
                  : 0;
                return (
                  <label key={investment.id} className="grid gap-2 rounded-xl border border-white/[0.08] p-3 sm:grid-cols-[minmax(0,1fr)_120px] sm:items-center">
                    <span>
                      <span className="block text-xs font-semibold text-slate-200">
                        {investment.name} · {investment.code}
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-500">
                        Valor atual {formatCurrencyFromCents(currentCents)} · {formatPercentage(percent)}
                      </span>
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={
                        destinations[investment.id]
                          ? (destinations[investment.id] / 100).toFixed(2)
                          : ""
                      }
                      onChange={(event) => setDestination(investment.id, event.target.value)}
                      placeholder="R$ 0,00"
                      className="w-full rounded-lg border border-white/10 bg-[#081321] px-3 py-2 text-xs text-white outline-none"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3 text-xs text-amber-200">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300">
            Voltar e editar
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={
              mode !== "cash" &&
              (reinvestedCents <= 0 ||
                destinationTotal !== reinvestedCents ||
                reinvestedCents > availableCents)
            }
            className="min-h-10 rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            Confirmar decisão
          </button>
        </div>
      </section>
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

function InvestorJournal({
  decisions,
}: {
  decisions: InvestorDecision[];
}) {
  return (
    <section className="mt-8">
      <SectionHeading
        eyebrow="JORNADA"
        title="Diário do Investidor"
        description="Decisões registradas durante os eventos da simulação."
      />
      {decisions.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#0c1929]/70 p-4 text-xs text-slate-500">
          Nenhuma decisão registrada ainda.
        </div>
      ) : (
        <ol className="mt-4 space-y-3">
          {[...decisions].reverse().map((decision) => (
            <li
              key={decision.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold text-emerald-300">
                    {decision.periodLabel}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-white">
                    {decision.eventTitle ?? "Decisão da jornada"} · {decision.type}
                  </p>
                </div>
                <p className="text-[10px] text-slate-500">
                  Caixa: {formatCurrencyFromCents(decision.cashCents)}
                </p>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-300">
                {decision.justification}
              </p>
              {decision.trades.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {decision.trades.map((trade, index) => (
                    <span
                      key={`${trade.investmentId}-${index}`}
                      className="rounded-lg border border-white/[0.08] px-2 py-1 text-[10px] text-slate-400"
                    >
                      {trade.type} · {trade.code} · {formatCurrencyFromCents(trade.valueCents)}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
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
