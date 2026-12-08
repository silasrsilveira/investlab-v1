"use client";

import type { Investment } from "../../types/investment";
import { GlossaryLabel } from "../GlossaryHelp";

interface InvestmentDetailsProps {
  investment: Investment;
  onClose: () => void;
}

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2,
});

export default function InvestmentDetails({
  investment,
  onClose,
}: InvestmentDetailsProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="investment-details-title"
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] shadow-2xl shadow-black/50 sm:rounded-3xl"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#0a1726]/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-widest text-sky-300">
                {investment.code}
              </span>
              {investment.instrumentType && (
                <span className="rounded-md border border-white/[0.08] px-2 py-0.5 text-[10px] text-slate-400">
                  {investment.instrumentType}
                </span>
              )}
            </div>
            <h2 id="investment-details-title" className="mt-1 text-lg font-semibold text-white sm:text-xl">
              {investment.name}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {investment.subcategory} · {currency.format(investment.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
            aria-label="Fechar análise"
          >
            <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="space-y-4 p-5 sm:space-y-5 sm:p-7">
          {investment.details.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5"
            >
              <h3 className="mb-4 text-sm font-semibold text-slate-200">
                {section.title}
              </h3>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                {section.fields.map((field) => (
                  <div key={field.label} className="min-w-0">
                    <dt className="text-[11px] leading-4 text-slate-500">
                      <GlossaryLabel label={field.label} value={field.value} />
                    </dt>
                    <dd className="mt-1 break-words text-sm font-medium leading-5 text-slate-200">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <p className="text-center text-[11px] leading-5 text-slate-600">
            Dados fictícios para fins exclusivamente educacionais.
          </p>
        </div>
      </section>
    </div>
  );
}
