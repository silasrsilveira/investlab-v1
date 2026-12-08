"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import EconomicNewsArticle from "../components/EconomicNewsArticle";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { createPeriodEvent } from "../lib/eventEngine";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";
import { INVESTMENT_PROFILE_RULES, isInvestmentProfile } from "../lib/investment-categories";
import { useChallengeDraft } from "../lib/challenge-draft";
import { executeTradingDecision, type TradeOrder } from "../lib/tradingEngine";
import {
  getDemonstrativeQuoteCents,
  getMarketTickDelayMs,
} from "../lib/animatedMarket";
import type { Investment } from "../types/investment";
import type { SimulatedAsset } from "../lib/simulationEngine";

type TradeSide = "BUY" | "SELL";
type AssetFilter = "all" | "stocks" | "fiis" | "crypto" | "fixedIncome";

function isUnitAsset(investment: Investment) {
  return ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(
    investment.subcategory,
  );
}

function Sparkline({
  values,
  negative,
}: {
  values: number[];
  negative: boolean;
}) {
  const points = values.map((value, index) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const x = values.length < 2 ? 60 : (index / (values.length - 1)) * 120;
    const y = 34 - ((value - min) / range) * 28;
    return `${x},${y}`;
  });

  return (
    <svg
      viewBox="0 0 120 40"
      role="img"
      aria-label="Evolução fictícia do preço por período da simulação"
      className="h-10 w-28 overflow-visible"
    >
      <polyline
        points={points.length > 1 ? points.join(" ") : "0,20 120,20"}
        fill="none"
        stroke={negative ? "#fb7185" : "#6ee7b7"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-all duration-700 ease-out"
      />
    </svg>
  );
}

function PriceHistoryChart({
  values,
}: {
  values: { label: string; priceCents: number }[];
}) {
  const prices = values.map((point) => point.priceCents);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || Math.max(max * 0.02, 1);
  const points = values.map((point, index) => {
    const x = values.length < 2 ? 10 : 10 + (index / (values.length - 1)) * 280;
    const y = 112 - ((point.priceCents - min) / range) * 92;
    return { x, y };
  });
  const firstPrice = prices[0] ?? 0;
  const latestPrice = prices.at(-1) ?? firstPrice;
  const positive = latestPrice > firstPrice;
  const negative = latestPrice < firstPrice;
  const stroke = positive
    ? "#6ee7b7"
    : negative
      ? "#fb7185"
      : "#94a3b8";

  return (
    <div>
      <svg
        viewBox="0 0 300 130"
        role="img"
        aria-label={`Histórico fictício do preço: ${values.map((point) => `${point.label} ${formatCurrencyFromCents(point.priceCents)}`).join(", ")}`}
        className="h-36 w-full overflow-visible"
      >
        {[20, 66, 112].map((y) => (
          <line
            key={y}
            x1="10"
            x2="290"
            y1={y}
            y2={y}
            stroke="rgba(148,163,184,0.16)"
            strokeDasharray="3 5"
          />
        ))}
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-700 ease-out"
        />
        {points.length > 0 && (
          <circle
            cx={points.at(-1)?.x}
            cy={points.at(-1)?.y}
            r="4"
            fill={stroke}
          />
        )}
      </svg>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{values[0]?.label ?? "Início"}</span>
        <span>{values.at(-1)?.label ?? "Atual"}</span>
      </div>
    </div>
  );
}

function getPositionResult(asset: SimulatedAsset) {
  const investedCents = Math.max(
    asset.costBasisCents - asset.withdrawalsCents,
    0,
  );
  const retainedIncomeCents = Math.max(
    asset.cumulativeIncomeCents - asset.reinvestedIncomeCents,
    0,
  );
  const resultCents =
    asset.valueCents + retainedIncomeCents - investedCents;
  return {
    investedCents,
    resultCents,
    resultPercent:
      investedCents > 0 ? (resultCents / investedCents) * 100 : 0,
  };
}

function Metric({
  label,
  value,
  accent = false,
  tone,
}: {
  label: string;
  value: string;
  accent?: boolean;
  tone?: "positive" | "negative";
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0c1929]/75 p-4">
      <p className="text-[10px] font-medium tracking-wide text-slate-500">
        {label}
      </p>
      <p className={`mt-1 text-lg font-semibold ${
        tone === "positive"
          ? "text-emerald-200"
          : tone === "negative"
            ? "text-rose-200"
            : accent
              ? "text-emerald-200"
              : "text-white"
      }`}>
        {value}
      </p>
    </div>
  );
}

export default function HomeBrokerPage() {
  const { draft, setDraft } = useChallengeDraft();
  const simulation = draft.simulationState;
  const snapshot = simulation?.history.at(-1);
  const investments = useMemo(() => {
    const trackedIds = new Set(
      snapshot?.assets.length
        ? snapshot.assets.map((asset) => asset.investmentId)
        : draft.selectedInvestmentIds,
    );
    const blockedSubcategories = isInvestmentProfile(draft.profile)
      ? INVESTMENT_PROFILE_RULES[draft.profile].blockedSubcategories
      : [];
    return INVESTMENTS.filter(
      (investment) =>
        trackedIds.has(investment.id) &&
        !blockedSubcategories.includes(investment.subcategory),
    );
  }, [draft.profile, draft.selectedInvestmentIds, snapshot]);
  const [selectedId, setSelectedId] = useState(
    draft.selectedInvestmentIds[0] ?? "",
  );
  const [side, setSide] = useState<TradeSide>("BUY");
  const [assetFilter, setAssetFilter] = useState<AssetFilter>("all");
  const [quantity, setQuantity] = useState("");
  const [justification, setJustification] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [portfolioSummaryOpen, setPortfolioSummaryOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const tickerKey = `${simulation?.seed ?? ""}|${snapshot?.periodIndex ?? -1}`;
  const tickerSeed = simulation?.seed ?? "";
  const [tickerState, setTickerState] = useState({ key: "", tick: 0 });
  const quoteTick = tickerState.key === tickerKey ? tickerState.tick : 0;
  const [marketPaused, setMarketPaused] = useState(false);

  useEffect(() => {
    if (!tickerSeed || marketPaused) return;
    const timeoutId = window.setTimeout(
      () =>
        setTickerState((current) => ({
          key: tickerKey,
          tick: (current.key === tickerKey ? current.tick : 0) + 1,
        })),
      getMarketTickDelayMs(tickerSeed, quoteTick),
    );
    return () => window.clearTimeout(timeoutId);
  }, [marketPaused, quoteTick, tickerKey, tickerSeed]);

  const activeSelectedId = investments.some(
    (investment) => investment.id === selectedId,
  )
    ? selectedId
    : investments[0]?.id ?? "";
  const selectedInvestment = investments.find(
    (item) => item.id === activeSelectedId,
  );
  const selectedAsset = snapshot?.assets.find(
    (asset) => asset.investmentId === activeSelectedId,
  );
  const unitAsset = selectedInvestment ? isUnitAsset(selectedInvestment) : false;
  const currentPriceCents = selectedAsset?.simulatedPriceCents ?? 0;
  const numericQuantity = Math.max(0, Number(quantity.replace(",", ".")) || 0);
  const orderValueCents = unitAsset
    ? Math.round(numericQuantity * currentPriceCents)
    : Math.round(numericQuantity * 100);
  const availableCents = snapshot
    ? snapshot.cashCents + (snapshot.availableIncomeCents ?? 0)
    : 0;
  const currentPeriod = simulation?.currentPeriodIndex ?? 0;
  const event =
    simulation?.pendingEvent ??
    simulation?.confirmedEvent ??
    (simulation && currentPeriod < 6
      ? createPeriodEvent(simulation.seed, currentPeriod + 1)
      : simulation?.lastEvent ?? null);
  const periodLocked = Boolean(
    simulation &&
      simulation.transactionLockedPeriodIndex === simulation.currentPeriodIndex,
  );
  const simulationComplete = currentPeriod >= 6;
  const executedOrders = (simulation?.investorDecisions ?? [])
    .flatMap((decision) =>
      decision.trades.map((trade) => ({ decision, trade })),
    )
    .reverse();
  const visibleInvestments = investments.filter((investment) => {
    if (assetFilter === "stocks") return investment.subcategory === "Ações";
    if (assetFilter === "fiis") return investment.subcategory === "FIIs";
    if (assetFilter === "crypto") {
      return investment.subcategory === "Criptomoedas";
    }
    if (assetFilter === "fixedIncome") {
      return investment.macroCategory === "fixedIncome";
    }
    return true;
  });

  const dollarPositionCents = selectedAsset?.valueCents ?? 0;
  const unitPosition = selectedAsset?.units ?? 0;
  const unitLimit =
    selectedInvestment?.subcategory === "Criptomoedas"
      ? unitPosition
      : Math.floor(unitPosition);
  const maxInputQuantity =
    side === "BUY"
      ? unitAsset
        ? currentPriceCents > 0
          ? availableCents / currentPriceCents
          : 0
        : availableCents / 100
      : unitAsset
        ? unitLimit
        : dollarPositionCents / 100;
  const previousPriceCents =
    simulation && simulation.history.length > 1
      ? simulation.history[simulation.history.length - 2].assets.find(
        (asset) => asset.investmentId === activeSelectedId,
        )?.simulatedPriceCents
      : undefined;
  const changePercent =
    previousPriceCents && previousPriceCents > 0
      ? ((currentPriceCents - previousPriceCents) / previousPriceCents) * 100
      : 0;
  const selectedPosition = selectedAsset
    ? getPositionResult(selectedAsset)
    : null;
  const selectedPriceHistory = selectedInvestment
    ? getPriceHistoryPoints(selectedInvestment.id)
    : [];
  const selectedLivePriceHistory = selectedInvestment
    ? getLivePriceHistory(selectedInvestment.id)
    : [];
  const selectedVisualPriceCents = selectedAsset
    ? getDemonstrativePrice(
        selectedAsset.investmentId,
        selectedAsset.simulatedPriceCents,
      )
    : 0;
  const selectedVisualChangePercent = selectedAsset
    ? getVisualChangePercent(
        selectedAsset.investmentId,
        selectedAsset.simulatedPriceCents,
      )
    : 0;
  const selectedPriceChangeCents =
    (selectedPriceHistory.at(-1)?.priceCents ?? currentPriceCents) -
    (selectedPriceHistory[0]?.priceCents ?? currentPriceCents);

  function getPriceHistoryPoints(investmentId: string) {
    return (simulation?.history ?? []).flatMap((period) => {
      const asset = period.assets.find(
        (item) => item.investmentId === investmentId,
      );
      return asset
        ? [{ label: period.periodLabel, priceCents: asset.simulatedPriceCents }]
        : [];
    });
  }

  function getDemonstrativePrice(investmentId: string, officialPriceCents: number, tick = quoteTick) {
    return getDemonstrativeQuoteCents(
      officialPriceCents,
      simulation?.seed ?? "",
      investmentId,
      tick,
    );
  }

  function getVisualChangePercent(investmentId: string, officialPriceCents: number) {
    const previousPriceCents =
      quoteTick > 0
        ? getDemonstrativePrice(
            investmentId,
            officialPriceCents,
            quoteTick - 1,
          )
        : simulation?.history.at(-2)?.assets.find(
            (asset) => asset.investmentId === investmentId,
          )?.simulatedPriceCents;
    const displayedPriceCents = getDemonstrativePrice(
      investmentId,
      officialPriceCents,
    );
    return previousPriceCents && previousPriceCents > 0
      ? ((displayedPriceCents - previousPriceCents) / previousPriceCents) * 100
      : 0;
  }

  function getLivePriceHistory(investmentId: string) {
    const officialHistory = getPriceHistoryPoints(investmentId);
    if (quoteTick === 0) return officialHistory;
    const asset = snapshot?.assets.find((item) => item.investmentId === investmentId);
    if (!asset) return officialHistory;
    const firstTick = Math.max(1, quoteTick - 7);
    const liveHistory = Array.from(
      { length: quoteTick - firstTick + 1 },
      (_, index) => {
        const tick = firstTick + index;
        return {
          label: `Ao vivo ${tick}`,
          priceCents: getDemonstrativePrice(
            investmentId,
            asset.simulatedPriceCents,
            tick,
          ),
        };
      },
    );
    return [...officialHistory, ...liveHistory];
  }

  const marketQuotes = investments.flatMap((investment) => {
    const asset = snapshot?.assets.find(
      (item) => item.investmentId === investment.id,
    );
    if (!asset) return [];
    return [{
      investment,
      asset,
      priceCents: getDemonstrativePrice(
        investment.id,
        asset.simulatedPriceCents,
      ),
      changePercent: getVisualChangePercent(
        investment.id,
        asset.simulatedPriceCents,
      ),
    }];
  });
  const marketGainers = marketQuotes
    .filter((quote) => quote.changePercent > 0)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, 3);
  const marketLosers = marketQuotes
    .filter((quote) => quote.changePercent < 0)
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, 3);

  function getNewsAssetContext(investment: Investment | undefined) {
    if (!investment) return "a carteira";
    if (investment.subcategory === "FIIs" || investment.subcategory === "Imóveis") {
      return "imóveis e fundos imobiliários";
    }
    if (investment.subcategory === "Criptomoedas") {
      return "mercado e ativos digitais";
    }
    if (investment.macroCategory === "fixedIncome") {
      return "juros, inflação e renda fixa";
    }
    return "empresas e setores";
  }

  function getOrder(): TradeOrder[] {
    if (!selectedInvestment || numericQuantity <= 0) return [];
    return [
      unitAsset
        ? {
            investmentId: selectedInvestment.id,
            quantity: numericQuantity,
          }
        : {
            investmentId: selectedInvestment.id,
            amountCents: orderValueCents,
          },
    ];
  }

  function executeOrder() {
    if (!simulation || !selectedInvestment || !event) return;
    const profileMaximumPercent =
      isInvestmentProfile(draft.profile)
        ? INVESTMENT_PROFILE_RULES[draft.profile].maxAssetConcentrationPercent
        : 20;
    const orders = getOrder();
    const result = executeTradingDecision(
      simulation,
      investments,
      side,
      side === "BUY" ? orders : [],
      side === "SELL" ? orders : [],
      justification,
      event,
      profileMaximumPercent,
    );
    if (result.error) {
      setError(result.error);
      setReviewOpen(false);
      return;
    }

    setDraft((current) => ({
      ...current,
      simulationState: {
        ...result.state,
        lastEvent: event,
        confirmedEvent: event,
      },
    }));
    const executedTrade =
      result.state.investorDecisions.at(-1)?.trades.at(-1);
    setSuccess(
      executedTrade
        ? `${executedTrade.type === "BUY" ? "Compra" : "Venda"} confirmada: ${executedTrade.code} · ${formatCurrencyFromCents(executedTrade.valueCents)}${isUnitAsset(selectedInvestment) ? ` · ${executedTrade.quantity.toLocaleString("pt-BR")} un.` : ""}.`
        : "Operação confirmada e registrada no histórico.",
    );
    setError(null);
    setReviewOpen(false);
    setQuantity("");
    setJustification("");
  }

  if (!simulation || !snapshot) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center sm:p-9">
          <BrandLogo />
          <h1 className="mt-6 text-2xl font-semibold text-white">
            Inicie sua simulação antes de negociar
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            A seleção e a alocação inicial são feitas no Mercado.
          </p>
          <Link
            href="/mercado"
            className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
          >
            Ir para o mercado
          </Link>
        </div>
      </main>
    );
  }

  const purchasingPower = formatCurrencyFromCents(availableCents);

  return (
    <main className="min-h-screen bg-[#07111f] px-4 pb-24 text-slate-100 sm:px-6 sm:pb-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] py-4">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:inline">
              Home Broker educacional · {snapshot.periodLabel}
            </span>
            <ThemeToggle />
          </div>
        </header>

        <section className="py-6 sm:py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-300">
                NEGOCIAÇÃO SIMULADA
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Home Broker
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                As cotações demonstrativas oscilam visualmente. Ordens e patrimônio usam somente o preço oficial da rodada.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMarketPaused((paused) => !paused)}
                aria-pressed={marketPaused}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.04]"
              >
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${marketPaused ? "bg-amber-300" : "animate-pulse bg-emerald-300"}`}
                />
                {marketPaused ? "Retomar mercado" : "Pausar mercado"}
              </button>
              <Link
                href="/simulacao"
                className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]"
              >
                Voltar à simulação
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-sky-300/15 bg-sky-300/[0.035] px-3 py-2.5 text-[10px] leading-5 text-sky-100/80">
            <span className="rounded-full bg-sky-300/10 px-2 py-0.5 font-semibold text-sky-200">
              COTAÇÃO DEMONSTRATIVA
            </span>
            <span>
              Oscila apenas na tela a cada 2–5 segundos; não altera saldo, carteira ou execução.
              Preços oficiais permanecem vinculados à rodada da simulação.
            </span>
            <span className="ml-auto text-slate-400">
              {marketPaused ? "Mercado pausado" : `Atualização visual ${quoteTick > 0 ? `· ${quoteTick}` : "em breve"}`}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Metric label="Patrimônio simulado" value={formatCurrencyFromCents(snapshot.portfolioValueCents)} />
            <Metric label="Saldo para compras" value={purchasingPower} accent />
            <Metric label="Rodada atual" value={snapshot.periodLabel} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[...snapshot.categories, {
              id: "cash",
              name: "Caixa",
              valueCents: snapshot.cashCents + (snapshot.availableIncomeCents ?? 0),
            }].map((category) => (
              <div
                key={category.id}
                className="rounded-xl border border-white/[0.07] bg-[#0c1929]/65 px-3 py-2.5"
              >
                <p className="truncate text-[10px] text-slate-500">
                  {category.name}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-200">
                  {formatCurrencyFromCents(category.valueCents)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {event ? (
          <section className="mb-6" aria-label="Notícia econômica durante a negociação">
            <EconomicNewsArticle event={event} />
            <p className="mt-2 rounded-lg border border-white/[0.06] bg-[#0c1929]/50 px-3 py-2 text-[10px] leading-5 text-slate-400">
              Notícia fictícia da rodada · contexto relacionado a{" "}
              <span className="text-slate-200">
                {getNewsAssetContext(selectedInvestment)}
              </span>
              . O evento não indica nem prevê o movimento de um ativo específico.
            </p>
          </section>
        ) : (
          <p className="mb-6 rounded-xl border border-white/[0.08] bg-[#0c1929]/70 p-4 text-sm text-slate-400">
            Não há novas notícias para esta rodada concluída.
          </p>
        )}

        {success && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-300/25 bg-emerald-300/[0.07] p-4 text-sm text-emerald-100"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-300/15 font-bold text-emerald-200">
              ✓
            </span>
            <span>
              <span className="block font-semibold">Operação executada</span>
              <span className="mt-1 block text-xs text-emerald-100/80">
                {success}
              </span>
            </span>
          </div>
        )}
        {error && (
          <p role="alert" className="mb-4 rounded-xl border border-rose-300/20 bg-rose-300/[0.05] p-3 text-sm text-rose-100">
            {error}
          </p>
        )}
        {periodLocked && (
          <p className="mb-4 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3 text-sm text-amber-100">
            Você já registrou uma operação nesta rodada. Avance a simulação para negociar novamente.
          </p>
        )}
        {simulationComplete && (
          <p className="mb-4 rounded-xl border border-sky-300/20 bg-sky-300/[0.04] p-3 text-sm text-sky-100">
            Simulação concluída. Consulte o relatório final para rever seus resultados.
          </p>
        )}

        <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)]">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1929]/75">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-base font-semibold text-white">Pregão demonstrativo</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Ações, FIIs e criptomoedas · variações visuais sem efeito financeiro.
                </p>
              </div>
              <span className="rounded-full border border-white/[0.08] px-3 py-1 text-[10px] text-slate-400">
                {visibleInvestments.length} ativos
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto border-b border-white/[0.07] px-4 py-3 sm:px-5">
              {([
                ["all", "Todos"],
                ["stocks", "Ações"],
                ["fiis", "FIIs"],
                ["crypto", "Criptomoedas"],
                ["fixedIncome", "Renda fixa"],
              ] as const).map(([filter, label]) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setAssetFilter(filter)}
                  aria-pressed={assetFilter === filter}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-medium transition ${
                    assetFilter === filter
                      ? "border-emerald-300/25 bg-emerald-300/[0.08] text-emerald-200"
                      : "border-white/[0.08] text-slate-400 hover:bg-white/[0.04]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid gap-3 border-b border-white/[0.07] p-4 sm:grid-cols-2 sm:p-5">
              {[
                { title: "Maiores altas", items: marketGainers, tone: "positive" as const },
                { title: "Maiores quedas", items: marketLosers, tone: "negative" as const },
              ].map(({ title, items, tone }) => (
                <section
                  key={title}
                  aria-label={title}
                  className="rounded-xl border border-white/[0.07] bg-[#081321]/55 p-3"
                >
                  <h3 className={`text-[10px] font-semibold uppercase tracking-wide ${tone === "positive" ? "text-emerald-300" : "text-rose-300"}`}>
                    {title}
                  </h3>
                  {items.length > 0 ? (
                    <ol className="mt-2 space-y-2">
                      {items.map(({ investment, priceCents, changePercent }) => (
                        <li key={investment.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(investment.id)}
                            className="flex w-full items-center justify-between gap-3 text-left"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-slate-200">
                                {investment.code}
                              </span>
                              <span className="block truncate text-[10px] text-slate-500">
                                {investment.subcategory} · {formatCurrencyFromCents(priceCents)}
                              </span>
                            </span>
                            <span className={`shrink-0 text-xs font-semibold ${tone === "positive" ? "text-emerald-300" : "text-rose-300"}`}>
                              {changePercent > 0 ? "▲" : "▼"} {formatPercentage(Math.abs(changePercent))}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-2 text-[10px] text-slate-500">Aguardando oscilação demonstrativa.</p>
                  )}
                </section>
              ))}
            </div>
            <div className="divide-y divide-white/[0.06]">
              {visibleInvestments.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-400">
                  Não há ativos desta categoria disponíveis para seu perfil.
                </p>
              ) : visibleInvestments.map((investment) => {
                const asset = snapshot.assets.find(
                  (item) => item.investmentId === investment.id,
                );
                if (!asset) return null;
                const displayedPriceCents = getDemonstrativePrice(
                  investment.id,
                  asset.simulatedPriceCents,
                );
                const change = getVisualChangePercent(
                  investment.id,
                  asset.simulatedPriceCents,
                );
                const trend = change > 0 ? "▲" : change < 0 ? "▼" : "•";
                const isSelected = activeSelectedId === investment.id;
                return (
                  <article
                    key={investment.id}
                    className={`grid gap-3 px-4 py-4 transition sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-5 ${
                      isSelected ? "bg-sky-300/[0.035]" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(investment.id);
                        setQuantity("");
                        setError(null);
                        setSuccess(null);
                      }}
                      className="min-w-0 text-left"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{investment.code}</span>
                        <span className="truncate text-xs text-slate-400">{investment.name}</span>
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-500">
                        {investment.subcategory} · Posição {isUnitAsset(investment)
                          ? `${asset.units.toLocaleString("pt-BR")} un.`
                          : formatCurrencyFromCents(asset.valueCents)}
                      </span>
                    {asset.valueCents > 0 && (
                      <span
                        className={`mt-1 block text-[10px] font-medium ${
                          getPositionResult(asset).resultCents > 0
                            ? "text-emerald-300"
                            : getPositionResult(asset).resultCents < 0
                              ? "text-rose-300"
                              : "text-slate-400"
                        }`}
                      >
                        {isUnitAsset(investment)
                          ? `Preço médio ${formatCurrencyFromCents(asset.averageCostCents)} · `
                          : ""}
                        Resultado{" "}
                        {getPositionResult(asset).resultCents >= 0 ? "+" : ""}
                        {formatCurrencyFromCents(
                          getPositionResult(asset).resultCents,
                        )}
                      </span>
                    )}
                    </button>
                    <div className="flex items-center justify-between gap-3 sm:block sm:text-right">
                      <div>
                        <p className={`text-sm font-semibold transition-colors duration-500 ${change > 0 ? "text-emerald-300" : change < 0 ? "text-rose-300" : "text-slate-200"}`}>
                          {formatCurrencyFromCents(displayedPriceCents)}
                        </p>
                        <p className={`text-[10px] font-medium ${change > 0 ? "text-emerald-300" : change < 0 ? "text-rose-300" : "text-slate-500"}`}>
                          {trend} {change > 0 ? "+" : change < 0 ? "-" : ""}{formatPercentage(Math.abs(change))}
                        </p>
                      </div>
                      <div className="sm:hidden">
                        <Sparkline values={getLivePriceHistory(investment.id).map((point) => point.priceCents)} negative={change < 0} />
                      </div>
                    </div>
                    <div className="hidden sm:block">
                      <Sparkline values={getLivePriceHistory(investment.id).map((point) => point.priceCents)} negative={change < 0} />
                    </div>
                    <div className="flex gap-2 sm:col-span-3 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(investment.id);
                          setSide("BUY");
                          setQuantity("");
                          setError(null);
                        }}
                        disabled={periodLocked || simulationComplete || !event}
                        className="min-h-9 flex-1 rounded-lg bg-emerald-400 px-3 text-xs font-semibold text-[#07111f] disabled:opacity-40 sm:flex-none"
                      >
                        Comprar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(investment.id);
                          setSide("SELL");
                          setQuantity("");
                          setError(null);
                        }}
                        disabled={periodLocked || simulationComplete || !event || asset.valueCents <= 0}
                        className="min-h-9 flex-1 rounded-lg border border-rose-300/20 px-3 text-xs font-semibold text-rose-200 disabled:opacity-40 sm:flex-none"
                      >
                        Vender
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
              BOLETA DE NEGOCIAÇÃO
            </p>
            <h2 className="mt-1 text-base font-semibold text-white">
              {side === "BUY" ? "Comprar ativo" : "Vender posição"}
            </h2>

            <label className="mt-4 block text-xs text-slate-400">
              Ativo
              <select
                value={activeSelectedId}
                onChange={(change) => {
                  setSelectedId(change.target.value);
                  setQuantity("");
                  setSuccess(null);
                }}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#081321] px-3 py-3 text-sm text-white"
              >
                {investments.map((investment) => (
                  <option key={investment.id} value={investment.id}>
                    {investment.code} · {investment.name}
                  </option>
                ))}
              </select>
            </label>

            {selectedInvestment && selectedAsset && (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Metric label="Preço oficial da rodada" value={formatCurrencyFromCents(currentPriceCents)} />
                  <Metric
                    label="Variação oficial da rodada"
                    value={`${changePercent >= 0 ? "+" : ""}${formatPercentage(changePercent)}`}
                    tone={changePercent >= 0 ? "positive" : "negative"}
                  />
                </div>
                <div
                  aria-live="polite"
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors duration-500 ${
                    selectedVisualChangePercent > 0
                      ? "border-emerald-300/20 bg-emerald-300/[0.05]"
                      : selectedVisualChangePercent < 0
                        ? "border-rose-300/20 bg-rose-300/[0.05]"
                        : "border-white/[0.08] bg-[#081321]/70"
                  }`}
                >
                  <div>
                    <p className="text-[9px] font-semibold tracking-wide text-slate-400">
                      COTAÇÃO DEMONSTRATIVA · NÃO EXECUTÁVEL
                    </p>
                    <p className={`mt-1 text-lg font-bold transition-colors duration-500 ${
                      selectedVisualChangePercent > 0
                        ? "text-emerald-300"
                        : selectedVisualChangePercent < 0
                          ? "text-rose-300"
                          : "text-slate-200"
                    }`}>
                      {formatCurrencyFromCents(selectedVisualPriceCents)}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold ${
                    selectedVisualChangePercent > 0
                      ? "text-emerald-300"
                      : selectedVisualChangePercent < 0
                        ? "text-rose-300"
                        : "text-slate-500"
                  }`}>
                    {selectedVisualChangePercent > 0
                      ? "▲ +"
                      : selectedVisualChangePercent < 0
                        ? "▼ −"
                        : "• "}
                    {formatPercentage(Math.abs(selectedVisualChangePercent))}
                  </span>
                </div>
                <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#081321]/70 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xs font-semibold text-slate-200">
                      Evolução histórica do preço
                    </h3>
                    <span
                      className={`text-[10px] font-semibold ${
                        selectedPriceChangeCents > 0
                          ? "text-emerald-300"
                          : selectedPriceChangeCents < 0
                            ? "text-rose-300"
                            : "text-slate-400"
                      }`}
                    >
                      {selectedPriceChangeCents > 0
                        ? "Valorização"
                        : selectedPriceChangeCents < 0
                          ? "Queda"
                          : "Estável"}
                    </span>
                  </div>
                  <div className="mt-2">
                    <PriceHistoryChart values={selectedLivePriceHistory} />
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {unitAsset && (
                    <Metric
                      label="Preço médio"
                      value={formatCurrencyFromCents(
                        selectedAsset.averageCostCents,
                      )}
                    />
                  )}
                  <Metric
                    label="Resultado estimado · posição"
                    value={`${(selectedPosition?.resultCents ?? 0) >= 0 ? "+" : ""}${formatCurrencyFromCents(selectedPosition?.resultCents ?? 0)} · ${selectedPosition?.resultPercent.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) ?? "0"}%`}
                    tone={
                      (selectedPosition?.resultCents ?? 0) >= 0
                        ? "positive"
                        : "negative"
                    }
                  />
                </div>
                <p className="mt-3 rounded-lg border border-sky-300/10 bg-sky-300/[0.035] p-3 text-[10px] leading-5 text-sky-100/75">
                  {selectedPosition && selectedPosition.investedCents > 0
                    ? selectedPosition.resultCents >= 0
                      ? "Lucro estimado: o valor atual e os rendimentos registrados superam o custo líquido da posição. Resultados passados não garantem resultados futuros."
                      : "Prejuízo estimado: o valor atual e os rendimentos registrados estão abaixo do custo líquido. Oscilações fazem parte do risco e podem continuar."
                    : "Risco: preços e resultados são fictícios e podem oscilar. Diversificação não elimina a possibilidade de perdas."}
                </p>
                <label className="mt-4 block text-xs text-slate-400">
                  {unitAsset
                    ? `Quantidade${selectedInvestment.subcategory === "Criptomoedas" ? "" : " (unidades inteiras)"}`
                    : side === "BUY"
                      ? "Valor a investir (R$)"
                      : "Valor a vender (R$)"}
                  <input
                    type="number"
                    min="0"
                    max={maxInputQuantity}
                    step={
                      !unitAsset
                        ? "0.01"
                        : selectedInvestment.subcategory === "Criptomoedas"
                          ? "0.0001"
                          : "1"
                    }
                    value={quantity}
                    onChange={(change) => setQuantity(change.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#081321] px-3 py-3 text-sm text-white outline-none focus:border-sky-300/40"
                  />
                </label>
                <div className="mt-3 space-y-2 rounded-xl border border-white/[0.07] bg-[#081321]/70 p-3 text-xs">
                  <div className="flex justify-between gap-3 text-slate-400">
                    <span>Quantidade / valor</span>
                    <span className="text-slate-200">
                      {unitAsset
                        ? numericQuantity.toLocaleString("pt-BR")
                        : formatCurrencyFromCents(orderValueCents)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-slate-400">
                    <span>Preço por unidade</span>
                    <span className="text-slate-200">{formatCurrencyFromCents(currentPriceCents)}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-white/[0.06] pt-2 font-semibold text-white">
                    <span>Valor estimado</span>
                    <span>{formatCurrencyFromCents(orderValueCents)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-slate-400">
                    <span>Saldo para compras</span>
                    <span>{purchasingPower}</span>
                  </div>
                </div>
              </>
            )}

            <label className="mt-4 block text-xs text-slate-400">
              Justificativa (mínimo 20 caracteres)
              <textarea
                rows={3}
                maxLength={280}
                value={justification}
                onChange={(change) => setJustification(change.target.value)}
                placeholder="Explique brevemente sua decisão..."
                className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-[#081321] px-3 py-3 text-sm text-white outline-none focus:border-sky-300/40"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setReviewOpen(true);
              }}
              disabled={
                !selectedInvestment ||
                !selectedAsset ||
                !event ||
                periodLocked ||
                simulationComplete ||
                numericQuantity <= 0 ||
                numericQuantity > maxInputQuantity ||
                (side === "BUY" && orderValueCents > availableCents) ||
                justification.trim().length < 20
              }
              className="mt-4 min-h-11 w-full rounded-xl bg-sky-300 px-4 text-sm font-bold text-[#07111f] transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              Revisar operação
            </button>
            <p className="mt-3 text-[10px] leading-5 text-slate-500">
              A operação será validada pelo motor de negociação existente. Preços não são cotações reais.
            </p>
          </aside>
        </section>

        <section
          aria-labelledby="broker-orders-title"
          className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1929]/75"
        >
          <div className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300">
              REGISTROS DA SIMULAÇÃO
            </p>
            <h2
              id="broker-orders-title"
              className="mt-1 text-base font-semibold text-white"
            >
              Histórico de ordens executadas
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Exibe somente operações registradas pelo motor de negociação.
            </p>
          </div>
          {executedOrders.length > 0 ? (
            <ol className="divide-y divide-white/[0.06]">
              {executedOrders.map(({ decision, trade }, index) => (
                <li
                  key={`${decision.id}-${trade.investmentId}-${index}`}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`mt-0.5 rounded-md border px-2 py-1 text-[9px] font-bold ${
                        trade.type === "BUY"
                          ? "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200"
                          : "border-rose-300/20 bg-rose-300/[0.06] text-rose-200"
                      }`}
                    >
                      {trade.type === "BUY" ? "COMPRA" : "VENDA"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-100">
                        {trade.code} · {trade.name}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {decision.periodLabel} ·{" "}
                        {trade.quantity > 0
                          ? `${trade.quantity.toLocaleString("pt-BR")} un. a ${formatCurrencyFromCents(trade.priceCents)}`
                          : "Aplicação por valor"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:block sm:text-right">
                    <span className="text-[10px] text-slate-500 sm:hidden">
                      Valor
                    </span>
                    <span className="text-xs font-semibold text-slate-200">
                      {formatCurrencyFromCents(trade.valueCents)}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="px-4 py-7 text-center text-xs text-slate-500">
              As ordens confirmadas aparecerão aqui, junto à rodada em que foram
              executadas.
            </p>
          )}
        </section>

        <button
          type="button"
          onClick={() => setPortfolioSummaryOpen(true)}
          className="fixed right-4 bottom-4 z-40 rounded-full border border-emerald-300/20 bg-emerald-400 px-4 py-3 text-xs font-semibold text-[#07111f] shadow-xl shadow-black/30"
        >
          Resumo da carteira
        </button>

        {portfolioSummaryOpen && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="broker-portfolio-summary-title"
              className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
                    POSIÇÕES ATUALIZADAS
                  </p>
                  <h2
                    id="broker-portfolio-summary-title"
                    className="mt-1 text-lg font-semibold text-white"
                  >
                    Resumo da carteira
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPortfolioSummaryOpen(false)}
                  aria-label="Fechar resumo da carteira"
                  className="size-9 rounded-lg border border-white/10 text-slate-400 hover:bg-white/[0.05] hover:text-white"
                >
                  ×
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Metric
                  label="Patrimônio"
                  value={formatCurrencyFromCents(snapshot.portfolioValueCents)}
                />
                <Metric
                  label="Investido"
                  value={formatCurrencyFromCents(snapshot.investedValueCents)}
                />
                <Metric
                  label="Disponível"
                  value={formatCurrencyFromCents(availableCents)}
                  accent
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[...snapshot.categories, {
                  id: "cash",
                  name: "Caixa",
                  valueCents:
                    snapshot.cashCents + (snapshot.availableIncomeCents ?? 0),
                }].map((category) => (
                  <div
                    key={category.id}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                  >
                    <p className="text-[10px] text-slate-500">{category.name}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-200">
                      {formatCurrencyFromCents(category.valueCents)}
                    </p>
                  </div>
                ))}
              </div>
              <h3 className="mt-5 text-xs font-semibold text-slate-300">
                Ativos com posição
              </h3>
              <ul className="mt-2 divide-y divide-white/[0.06] rounded-xl border border-white/[0.08]">
                {investments
                  .filter((investment) => {
                    const asset = snapshot.assets.find(
                      (item) => item.investmentId === investment.id,
                    );
                    return (asset?.valueCents ?? 0) > 0;
                  })
                  .map((investment) => {
                    const asset = snapshot.assets.find(
                      (item) => item.investmentId === investment.id,
                    );
                    return (
                      <li
                        key={investment.id}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-slate-200">
                            {investment.name}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {investment.code}
                          </span>
                        </span>
                        <span className="shrink-0 text-slate-300">
                          {formatCurrencyFromCents(asset?.valueCents ?? 0)}
                          {asset && (
                            <span
                              className={`mt-1 block text-right text-[10px] ${
                                getPositionResult(asset).resultCents > 0
                                  ? "text-emerald-300"
                                  : getPositionResult(asset).resultCents < 0
                                    ? "text-rose-300"
                                    : "text-slate-500"
                              }`}
                            >
                              {isUnitAsset(investment)
                                ? `Médio ${formatCurrencyFromCents(asset.averageCostCents)} · `
                                : ""}
                              Resultado{" "}
                              {getPositionResult(asset).resultCents >= 0
                                ? "+"
                                : ""}
                              {formatCurrencyFromCents(
                                getPositionResult(asset).resultCents,
                              )}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
              </ul>
            </section>
          </div>
        )}

        {reviewOpen && selectedInvestment && selectedAsset && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/85 p-0 backdrop-blur-sm sm:items-center sm:p-5">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="broker-confirm-title"
              className="w-full max-w-lg rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
            >
              <p className="text-[10px] font-semibold tracking-[0.18em] text-sky-300">
                CONFIRMAÇÃO
              </p>
              <h2 id="broker-confirm-title" className="mt-2 text-xl font-semibold text-white">
                Confirmar {side === "BUY" ? "compra" : "venda"}?
              </h2>
              <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#081321]/70 p-4">
                <p className="text-sm font-semibold text-white">
                  {selectedInvestment.code} · {selectedInvestment.name}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {unitAsset
                    ? `Quantidade: ${numericQuantity.toLocaleString("pt-BR")} · Preço unitário: ${formatCurrencyFromCents(currentPriceCents)}`
                    : `Valor aplicado: ${formatCurrencyFromCents(orderValueCents)} · Preço de referência: ${formatCurrencyFromCents(currentPriceCents)}`}
                </p>
                <p className="mt-2 text-lg font-semibold text-sky-200">
                  {formatCurrencyFromCents(orderValueCents)}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {justification.trim()}
                </p>
              </div>
              {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setReviewOpen(false)}
                  className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300"
                >
                  Voltar e editar
                </button>
                <button
                  type="button"
                  onClick={executeOrder}
                  className="min-h-10 rounded-lg bg-emerald-400 px-4 text-xs font-bold text-[#07111f]"
                >
                  Confirmar operação simulada
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
