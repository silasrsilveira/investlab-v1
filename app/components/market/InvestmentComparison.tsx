"use client";

import type { Investment } from "../../types/investment";
import { GlossaryLabel } from "../GlossaryHelp";

interface InvestmentComparisonProps {
  investments: Investment[];
  onClose: () => void;
}

function metricsFor(investment: Investment) {
  const metrics = new Map<string, string>([
    ["Preço", investment.price.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 2,
    })],
    ...investment.summary.map((metric) => [metric.label, metric.value] as const),
  ]);
  investment.details.forEach((section) => {
    section.fields.forEach((metric) => {
      metrics.set(metric.label, metric.value);
    });
  });
  return metrics;
}

export default function InvestmentComparison({
  investments,
  onClose,
}: InvestmentComparisonProps) {
  const values = investments.map(metricsFor);
  const labels = Array.from(new Set(values.flatMap((metrics) => Array.from(metrics.keys()))));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="investment-comparison-title"
        className="max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-t-3xl border border-white/10 bg-[#0a1726] shadow-2xl shadow-black/50 sm:rounded-3xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-7">
          <div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-sky-300">
              COMPARADOR
            </div>
            <h2 id="investment-comparison-title" className="mt-1 text-lg font-semibold text-white sm:text-xl">
              Indicadores lado a lado
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Compare as informações e tire suas próprias conclusões.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
            aria-label="Fechar comparador"
          >
            <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="max-h-[calc(92vh-96px)] overflow-auto p-4 sm:p-6">
          <div className="min-w-[700px] overflow-hidden rounded-xl border border-white/[0.08]">
            <div
              className="grid bg-white/[0.035]"
              style={{
                gridTemplateColumns: `minmax(150px, 1fr) repeat(${investments.length}, minmax(150px, 1fr))`,
              }}
            >
              <div className="border-b border-white/[0.08] p-3 text-xs font-medium text-slate-500">
                Indicador
              </div>
              {investments.map((investment) => (
                <div key={investment.id} className="border-b border-l border-white/[0.08] p-3">
                  <div className="text-xs font-semibold text-slate-100">{investment.code}</div>
                  <div className="mt-1 text-[11px] text-slate-400">{investment.name}</div>
                </div>
              ))}
              {labels.map((label) => (
                <div key={label} className="contents">
                  <div className="border-b border-white/[0.06] p-3 text-xs text-slate-400">
                    <GlossaryLabel
                      label={label}
                      value={values
                        .map((metrics) => metrics.get(label) ?? "")
                        .join(" ")}
                    />
                  </div>
                  {values.map((metrics, index) => (
                    <div
                      key={`${investments[index].id}-${label}`}
                      className="border-b border-l border-white/[0.06] p-3 text-xs text-slate-200"
                    >
                      {metrics.get(label) ?? "—"}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-600">
            Os indicadores são apresentados sem classificação ou recomendação.
          </p>
        </div>
      </section>
    </div>
  );
}
