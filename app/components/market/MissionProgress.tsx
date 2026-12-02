"use client";

import { useState } from "react";
import {
  INVESTMENT_MACRO_CATEGORIES,
  type InvestmentMacroCategoryId,
} from "../../lib/investment-categories";
import type { MissionValidation } from "../../types/investment";

interface MissionProgressProps {
  validation: MissionValidation;
  onViewRules: () => void;
  onNavigate: (category: InvestmentMacroCategoryId) => void;
  className?: string;
}

export default function MissionProgress({
  validation,
  onViewRules,
  onNavigate,
  className = "",
}: MissionProgressProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <aside className={`rounded-2xl border border-white/[0.08] bg-[#0c1929]/85 p-4 sm:p-5 ${className}`}>
      <button
        type="button"
        onClick={() => setMobileExpanded((expanded) => !expanded)}
        aria-expanded={mobileExpanded}
        className="flex w-full items-center justify-between gap-3 text-left xl:cursor-default"
      >
        <div>
          <div className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
            SUA MISSÃO
          </div>
          <h2 className="mt-1 text-base font-semibold text-white">Sua missão</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-sky-300/15 bg-sky-300/[0.06] px-2.5 py-1.5 text-xs font-semibold text-sky-200">
            <span className="xl:hidden">Progresso </span>
            {validation.validTotal}/{validation.requiredTotal}
          </div>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className={`size-4 text-slate-500 transition-transform xl:hidden ${mobileExpanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>

      <div className={`${mobileExpanded ? "block" : "hidden"} mt-4 xl:block`}>
        <div className="space-y-2.5">
          {INVESTMENT_MACRO_CATEGORIES.map((category) => {
            const progress = validation.categories.find(
              (item) => item.id === category.id,
            );
            const target = progress?.required ?? 0;
            const count = progress?.selected ?? 0;
            const locked = progress?.blocked ?? true;
            const complete = progress?.complete ?? false;
            const rowClass = `flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-3 text-left transition ${
              locked
                ? "border-rose-300/10 bg-rose-300/[0.025]"
                : complete
                  ? "border-emerald-300/20 bg-emerald-300/[0.04] hover:border-emerald-300/35"
                  : "border-white/[0.06] bg-[#081321]/70 hover:border-white/[0.12]"
            }`;
            const rowContent = (
              <>
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`shrink-0 text-sm ${complete ? "text-emerald-300" : locked ? "text-rose-200/70" : "text-slate-500"}`} aria-hidden="true">
                    {complete ? "✓" : locked ? <LockIcon /> : "○"}
                  </span>
                  <span className={`text-xs font-medium ${complete ? "text-emerald-200" : "text-slate-300"}`}>
                    {category.name}
                  </span>
                </span>
                {locked ? (
                  <span className="text-[10px] text-rose-200/70">Bloqueada</span>
                ) : target === undefined ? (
                  <span className="text-xs text-slate-500">—/—</span>
                ) : (
                  <span className={`shrink-0 text-xs font-semibold ${complete ? "text-emerald-300" : "text-slate-400"}`}>
                    {count}/{target}
                    {complete && (
                      <span className="ml-1.5 text-[10px] font-medium">
                        Concluído
                      </span>
                    )}
                  </span>
                )}
              </>
            );

            return locked ? (
              <div key={category.id} className={rowClass}>
                {rowContent}
              </div>
            ) : (
              <button
                key={category.id}
                type="button"
                onClick={() => onNavigate(category.id)}
                className={rowClass}
                aria-label={`Explorar ${category.name}: ${count} de ${target ?? 0}`}
              >
                {rowContent}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4 text-sm">
          <span className="font-medium text-slate-300">Total</span>
          <span className={`font-semibold ${validation.complete ? "text-emerald-300" : "text-slate-300"}`}>
            {validation.validTotal}/{validation.requiredTotal}
          </span>
        </div>
        <button
          type="button"
          onClick={onViewRules}
          className="mt-3 min-h-9 w-full rounded-lg border border-white/[0.08] text-xs font-medium text-slate-400 transition hover:border-white/15 hover:bg-white/[0.03] hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          Ver regras
        </button>
      </div>
    </aside>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
      <rect x="3.25" y="7" width="9.5" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

