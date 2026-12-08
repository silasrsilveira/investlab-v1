"use client";

import Link from "next/link";
import { useMemo } from "react";
import { INVESTMENTS } from "../data/investments";
import { INVESTMENT_MACRO_CATEGORIES } from "../lib/investment-categories";
import { CAMPAIGN_MISSIONS, getCompletedMissions } from "../lib/missionCampaign";
import { useChallengeDraft } from "../lib/challenge-draft";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";
import type { SimulatedAsset } from "../lib/simulationEngine";

const CATEGORY_COLORS = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399"];

function getAssetResult(asset: SimulatedAsset) {
  const netInvestedCents = Math.max(
    asset.costBasisCents - asset.withdrawalsCents,
    0,
  );
  const retainedIncomeCents = Math.max(
    asset.cumulativeIncomeCents - asset.reinvestedIncomeCents,
    0,
  );
  return asset.valueCents + retainedIncomeCents - netInvestedCents;
}

function Metric({
  label,
  value,
  detail,
  tone = "neutral",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.07] bg-[#081321]/70 p-4">
      <p className="text-[10px] font-medium tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className={`mt-1 break-words text-lg font-semibold ${
          tone === "positive"
            ? "text-emerald-200"
            : tone === "negative"
              ? "text-rose-200"
              : "text-white"
        }`}
      >
        {value}
      </p>
      {detail && <p className="mt-1 text-[10px] leading-4 text-slate-500">{detail}</p>}
    </div>
  );
}

function PortfolioHistoryChart({
  values,
}: {
  values: { label: string; valueCents: number }[];
}) {
  const amounts = values.map((point) => point.valueCents);
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  const range = max - min || Math.max(max * 0.02, 1);
  const points = values.map((point, index) => {
    const x = values.length < 2 ? 12 : 12 + (index / (values.length - 1)) * 276;
    const y = 104 - ((point.valueCents - min) / range) * 80;
    return `${x},${y}`;
  });

  if (values.length === 0) {
    return <p className="py-12 text-center text-sm text-slate-500">Sem dados de evolução.</p>;
  }

  return (
    <div>
      <svg
        viewBox="0 0 300 120"
        role="img"
        aria-label={`Evolução patrimonial: ${values.map((point) => `${point.label}, ${formatCurrencyFromCents(point.valueCents)}`).join("; ")}`}
        className="h-36 w-full"
      >
        {[24, 64, 104].map((y) => (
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
          points={points.join(" ")}
          fill="none"
          stroke="#6ee7b7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.length > 0 && (
          <circle
            cx={points.at(-1)?.split(",")[0]}
            cy={points.at(-1)?.split(",")[1]}
            r="4"
            fill="#6ee7b7"
          />
        )}
      </svg>
      <div className="flex justify-between text-[10px] text-slate-500">
        <span>{values[0]?.label}</span>
        <span>{values.at(-1)?.label}</span>
      </div>
    </div>
  );
}

function AllocationDonut({
  parts,
  totalCents,
}: {
  parts: { name: string; valueCents: number; color: string }[];
  totalCents: number;
}) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const visibleParts = parts.filter((part) => part.valueCents > 0);

  return (
    <div className="grid items-center gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
      <svg
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Distribuição: ${visibleParts.map((part) => `${part.name} ${formatPercentage(totalCents > 0 ? (part.valueCents / totalCents) * 100 : 0)}`).join(", ") || "sem investimentos"}`}
        className="mx-auto size-28"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.14)"
          strokeWidth="12"
        />
        {visibleParts.map((part, index) => {
          const fraction = totalCents > 0 ? part.valueCents / totalCents : 0;
          const dash = fraction * circumference;
          const currentOffset = visibleParts
            .slice(0, index)
            .reduce(
              (total, previous) =>
                total +
                (totalCents > 0
                  ? previous.valueCents / totalCents
                  : 0) *
                  circumference,
              0,
            );
          return (
            <circle
              key={part.name}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={part.color}
              strokeWidth="12"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-currentOffset}
              transform="rotate(-90 50 50)"
            />
          );
        })}
      </svg>
      <ul className="grid gap-2">
        {parts.map((part) => (
          <li key={part.name} className="flex min-w-0 items-center gap-2 text-xs">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: part.color }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-slate-400">{part.name}</span>
            <span className="shrink-0 text-slate-200">
              {formatPercentage(totalCents > 0 ? (part.valueCents / totalCents) * 100 : 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StudentPortfolioDashboard() {
  const { draft } = useChallengeDraft();
  const simulation = draft.simulationState;
  const snapshot = simulation?.history.at(-1);
  const initialSnapshot = simulation?.history[0];
  const completedMissions = getCompletedMissions({
    name: draft.name,
    avatarId: draft.avatarId,
    initialQuizScore: draft.initialQuizScore,
    analyzedInvestmentIds: draft.analyzedInvestmentIds,
    simulationState: simulation,
    finalQuizScore: draft.finalQuizScore,
  });
  const currentMission = CAMPAIGN_MISSIONS.find(
    (mission) => !completedMissions.includes(mission.id),
  );

  const investmentsById = useMemo(
    () => new Map(INVESTMENTS.map((investment) => [investment.id, investment])),
    [],
  );

  if (!simulation || !snapshot || !initialSnapshot) {
    return (
      <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
              PAINEL DO INVESTIDOR
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">Sua carteira</h2>
            <p className="mt-1 text-sm text-slate-400">
              Inicie a simulação para acompanhar patrimônio, posições e rendimentos.
            </p>
          </div>
          <Link
            href="/missao"
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] hover:bg-emerald-300"
          >
            Continuar missão
          </Link>
        </div>
      </section>
    );
  }

  const profitCents = snapshot.portfolioValueCents - simulation.initialCapitalCents;
  const returnPercent = simulation.initialCapitalCents > 0
    ? (profitCents / simulation.initialCapitalCents) * 100
    : 0;
  const allocations = [
    ...snapshot.categories.map((category, index) => ({
      name: category.name,
      valueCents: category.valueCents,
      color: CATEGORY_COLORS[index],
    })),
    {
      name: "Caixa e rendimentos disponíveis",
      valueCents: snapshot.cashCents + (snapshot.availableIncomeCents ?? 0),
      color: CATEGORY_COLORS[3],
    },
  ];
  const activeAssets = snapshot.assets.flatMap((asset) => {
    const investment = investmentsById.get(asset.investmentId);
    return investment &&
      (asset.valueCents > 0 ||
        asset.costBasisCents > 0 ||
        asset.units > 0)
      ? [{ asset, investment, resultCents: getAssetResult(asset) }]
      : [];
  });
  const largestAsset = activeAssets.reduce(
    (largest, item) => Math.max(largest, item.asset.valueCents),
    0,
  );
  const largestAssetPercent = snapshot.portfolioValueCents > 0
    ? (largestAsset / snapshot.portfolioValueCents) * 100
    : 0;
  const activeClasses = snapshot.categories.filter((category) => category.valueCents > 0).length;
  const classIndex = new Map(
    INVESTMENT_MACRO_CATEGORIES.map((category, index) => [category.id, index]),
  );

  const activity = [
    ...(simulation.investorDecisions ?? []).flatMap((decision) =>
      decision.trades.map((trade, index) => ({
        key: `${decision.id}-${index}`,
        periodIndex: decision.periodIndex,
        periodLabel: decision.periodLabel,
        title: `${trade.type === "BUY" ? "Compra" : "Venda"} · ${trade.code}`,
        detail: `${trade.quantity.toLocaleString("pt-BR")} un. · ${formatCurrencyFromCents(trade.valueCents)}`,
        amountCents: trade.valueCents,
        kind: trade.type === "BUY" ? "buy" as const : "sell" as const,
      })),
    ),
    ...(snapshot.incomeOrigins ?? []).map((origin) => ({
      key: `income-${origin.investmentId}-${origin.periodLabel}-${origin.type}`,
      periodIndex:
        simulation.history.find((period) => period.periodLabel === origin.periodLabel)?.periodIndex ?? 0,
      periodLabel: origin.periodLabel,
      title: `${origin.type} · ${origin.investmentCode}`,
      detail: origin.investmentName,
      amountCents: origin.amountCents,
      kind: "income" as const,
    })),
  ].sort((a, b) => b.periodIndex - a.periodIndex);

  return (
    <section
      aria-labelledby="student-portfolio-title"
      className="mb-6 space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
            PAINEL DO INVESTIDOR · {snapshot.periodLabel}
          </p>
          <h2 id="student-portfolio-title" className="mt-1 text-xl font-semibold text-white">
            Patrimônio e carteira
          </h2>
        </div>
        <Link
          href={currentMission?.href ?? "/resultado"}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] transition hover:bg-emerald-300"
        >
          Continuar missão
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Patrimônio atual" value={formatCurrencyFromCents(snapshot.portfolioValueCents)} />
        <Metric
          label="Saldo disponível"
          value={formatCurrencyFromCents(snapshot.cashCents + (snapshot.availableIncomeCents ?? 0))}
          detail="Inclui rendimentos disponíveis para decisão"
        />
        <Metric
          label={profitCents >= 0 ? "Lucro acumulado" : "Prejuízo acumulado"}
          value={`${profitCents >= 0 ? "+" : ""}${formatCurrencyFromCents(profitCents)}`}
          tone={profitCents >= 0 ? "positive" : "negative"}
        />
        <Metric
          label="Rentabilidade"
          value={`${returnPercent >= 0 ? "+" : ""}${formatPercentage(returnPercent)}`}
          detail="Em relação ao capital inicial"
          tone={returnPercent >= 0 ? "positive" : "negative"}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-white">Evolução patrimonial</h3>
          <PortfolioHistoryChart
            values={simulation.history.map((period) => ({
              label: period.periodLabel,
              valueCents: period.portfolioValueCents,
            }))}
          />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Metric label="Patrimônio inicial" value={formatCurrencyFromCents(initialSnapshot.portfolioValueCents)} />
            <Metric
              label="Variação total"
              value={`${profitCents >= 0 ? "+" : ""}${formatCurrencyFromCents(profitCents)}`}
              tone={profitCents >= 0 ? "positive" : "negative"}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5">
          <h3 className="mb-1 text-sm font-semibold text-white">Distribuição por classe</h3>
          <p className="mb-3 text-xs text-slate-500">Composição do patrimônio atual, incluindo caixa.</p>
          <AllocationDonut parts={allocations} totalCents={snapshot.portfolioValueCents} />
        </section>
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">Investimentos</h3>
            <p className="mt-1 text-xs text-slate-500">Preço médio, valor atual e resultado estimado.</p>
          </div>
          <Link href="/home-broker" className="text-xs font-medium text-emerald-300 hover:text-emerald-200">
            Abrir Home Broker
          </Link>
        </div>
        {activeAssets.length > 0 ? (
          <ul className="divide-y divide-white/[0.06]">
            {activeAssets.map(({ asset, investment, resultCents }) => {
              const isUnitAsset = ["Ações", "FIIs", "ETFs", "BDRs", "Criptomoedas"].includes(investment.subcategory);
              const macroIndex = classIndex.get(investment.macroCategory) ?? 0;
              return (
                <li key={asset.investmentId} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,0.8fr))] sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{investment.code} · {investment.name}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[macroIndex] }} />
                      {investment.subcategory}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">{isUnitAsset ? "Preço médio" : "Valor aplicado"}</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-200">
                      {formatCurrencyFromCents(isUnitAsset ? asset.averageCostCents : asset.costBasisCents)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Valor atual</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-200">{formatCurrencyFromCents(asset.valueCents)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Resultado</p>
                    <p className={`mt-0.5 text-xs font-semibold ${resultCents >= 0 ? "text-emerald-200" : "text-rose-200"}`}>
                      {resultCents >= 0 ? "+" : ""}{formatCurrencyFromCents(resultCents)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-5 text-sm text-slate-500">Ainda não há posições para exibir.</p>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-2xl border border-sky-300/15 bg-sky-300/[0.035] p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-white">Aprenda com sua distribuição</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-xl border border-white/[0.07] bg-[#081321]/50 p-3">
              <p className="text-xs font-medium text-slate-200">Diversificação</p>
              <p className="mt-1 text-lg font-semibold text-sky-200">{activeClasses} de {INVESTMENT_MACRO_CATEGORIES.length} classes</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-400">
                Distribuir entre classes pode reduzir a dependência de um único tipo de investimento, mas não elimina riscos.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#081321]/50 p-3">
              <p className="text-xs font-medium text-slate-200">Maior posição individual</p>
              <p className="mt-1 text-lg font-semibold text-amber-200">{formatPercentage(largestAssetPercent)}</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-400">
                A concentração mostra quanto do patrimônio está em uma posição; concentração elevada amplia o impacto de oscilações desse ativo.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-white">Histórico de operações e rendimentos</h3>
          {activity.length > 0 ? (
            <ul className="mt-3 divide-y divide-white/[0.06]">
              {activity.map((item) => (
                <li key={item.key} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold ${
                      item.kind === "buy"
                        ? "text-sky-200"
                        : item.kind === "sell"
                          ? "text-amber-200"
                          : "text-emerald-200"
                    }`}>
                      {item.title}
                    </p>
                    <p className="mt-1 truncate text-[10px] text-slate-500">{item.periodLabel} · {item.detail}</p>
                  </div>
                  <span className="text-xs font-medium text-slate-200">{formatCurrencyFromCents(item.amountCents)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 py-5 text-sm text-slate-500">Compras, vendas e rendimentos aparecerão aqui conforme a jornada avançar.</p>
          )}
        </section>
      </div>
    </section>
  );
}
