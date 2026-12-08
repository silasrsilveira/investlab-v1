"use client";

import type { Investment } from "../../types/investment";
import { GlossaryLabel } from "../GlossaryHelp";
import { getInvestmentComparisonLabel } from "../../data/investments";

interface InvestmentCardProps {
  investment: Investment;
  selected: boolean;
  locked: boolean;
  selectionLimitMessage: string | null;
  compareChecked: boolean;
  compareDisabled: boolean;
  showSelectionControls?: boolean;
  onAnalyze: (investment: Investment) => void;
  onToggleSelection: (investment: Investment) => void;
  onToggleComparison: (investment: Investment) => void;
}

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2,
});

export default function InvestmentCard({
  investment,
  selected,
  locked,
  selectionLimitMessage,
  compareChecked,
  compareDisabled,
  showSelectionControls = true,
  onAnalyze,
  onToggleSelection,
  onToggleComparison,
}: InvestmentCardProps) {
  const comparisonLabel = getInvestmentComparisonLabel(investment);

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-[#0c1929]/85 p-4 transition sm:p-5 ${
        locked
          ? "border-white/[0.06] opacity-75"
          : selected
            ? "border-emerald-300/30 shadow-lg shadow-emerald-950/20"
            : "border-white/[0.08] hover:border-white/[0.15]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold tracking-wide text-white">{investment.code}</h3>
            {investment.instrumentType && (
              <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-slate-400">
                {investment.instrumentType}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-300">{investment.name}</p>
        </div>
        {selected && showSelectionControls && (
          <span className="rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-2 py-1 text-[10px] font-medium text-emerald-200">
            Selecionado
          </span>
        )}
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <div className="text-[11px] text-slate-500">
            {investment.sector ?? investment.subcategory}
          </div>
          <div className="mt-1 text-lg font-semibold text-slate-100">
            {currency.format(investment.price)}
          </div>
        </div>
        <span className="max-w-[50%] text-right text-[10px] leading-4 text-slate-500">
          {investment.subcategory}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-y border-white/[0.06] py-3">
        {investment.summary.slice(0, 3).map((metric) => (
          <div key={metric.label} className="min-w-0">
            <div className="truncate text-[10px] text-slate-500">
              <GlossaryLabel label={metric.label} value={metric.value} />
            </div>
            <div className="mt-1 truncate text-xs font-medium text-slate-200">
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {locked ? (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-300/10 bg-rose-300/[0.04] px-3 py-2.5 text-xs leading-5 text-rose-100/80">
          <svg viewBox="0 0 16 16" fill="none" className="mt-0.5 size-4 shrink-0 text-rose-300" aria-hidden="true">
            <rect x="3.25" y="7" width="9.5" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          Indisponível para seu perfil neste desafio.
        </div>
      ) : (
        <label className="mt-3 inline-flex w-fit cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={compareChecked}
            disabled={compareDisabled}
            onChange={() => onToggleComparison(investment)}
            className="size-3.5 accent-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Marcar ${investment.code} para comparar`}
          />
          Comparar <span className="text-slate-600">· {comparisonLabel}</span>
        </label>
      )}

      <div className="mt-auto flex gap-2 pt-4">
        {showSelectionControls && (
          <>
            <button
              type="button"
              onClick={() => onAnalyze(investment)}
              disabled={locked}
              className="min-h-10 flex-1 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Analisar
            </button>
            <button
              type="button"
              onClick={() => onToggleSelection(investment)}
              disabled={locked || (!selected && selectionLimitMessage !== null)}
              title={!selected ? selectionLimitMessage ?? undefined : undefined}
              aria-label={
                !selected && selectionLimitMessage
                  ? `${investment.code}: ${selectionLimitMessage}`
                  : undefined
              }
              className={`min-h-10 flex-1 rounded-lg px-3 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 ${
                selected && showSelectionControls
                  ? "border border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200 hover:bg-emerald-300/[0.12]"
                  : selectionLimitMessage
                    ? "border border-white/10 bg-slate-700 text-slate-400 opacity-75"
                    : "bg-emerald-400 text-[#07111f] hover:bg-emerald-300"
              }`}
            >
              {selected
                ? "Remover"
                : selectionLimitMessage
                  ? "Limite atingido"
                  : "Adicionar"}
            </button>
          </>
        )}
      </div>
      {showSelectionControls && !selected && selectionLimitMessage && (
        <p
          className="mt-2 text-[10px] leading-4 text-slate-500"
          title={selectionLimitMessage}
        >
          {selectionLimitMessage}
        </p>
      )}
    </article>
  );
}
