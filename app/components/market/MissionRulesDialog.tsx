"use client";

import {
  INVESTMENT_MACRO_CATEGORIES,
  INVESTMENT_PROFILE_RULES,
  type InvestmentProfile,
} from "../../lib/investment-categories";
import { REQUIRED_TOTAL } from "../../lib/market-mission";

interface MissionRulesDialogProps {
  profile: InvestmentProfile | null;
  onClose: () => void;
}

const profileNames = {
  conservador: "Conservador",
  moderado: "Moderado",
  arrojado: "Arrojado",
} as const;

export default function MissionRulesDialog({
  profile,
  onClose,
}: MissionRulesDialogProps) {
  const rules = profile ? INVESTMENT_PROFILE_RULES[profile] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="mission-rules-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-7"
      >
        <header className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
              REGRAS DA MISSÃO
            </div>
            <h2 id="mission-rules-title" className="mt-1 text-lg font-semibold text-white sm:text-xl">
              {profile ? `Perfil ${profileNames[profile]}` : "Regras do desafio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
            aria-label="Fechar regras"
          >
            <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="mt-5 space-y-5">
          <section>
            <h3 className="text-xs font-semibold tracking-wide text-slate-300">
              ESCOLHAS OBRIGATÓRIAS
            </h3>
            {rules ? (
              <ul className="mt-3 space-y-2">
                {INVESTMENT_MACRO_CATEGORIES.map((category) => (
                  <li
                    key={category.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3"
                  >
                    <span className="text-sm text-slate-300">{category.name}</span>
                    <span className="text-sm font-semibold text-slate-200">
                      {rules.allocation[category.id] === 0
                        ? "Bloqueada"
                        : `Exatamente ${rules.allocation[category.id]}`}
                    </span>
                  </li>
                ))}
                <li className="flex items-center justify-between rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] px-3.5 py-3">
                  <span className="text-sm font-medium text-slate-200">Total</span>
                  <span className="text-sm font-semibold text-emerald-200">
                    {REQUIRED_TOTAL} escolhas
                  </span>
                </li>
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                Selecione seu perfil para consultar as regras específicas.
              </p>
            )}
          </section>

          {rules && (
            <section>
              <h3 className="text-xs font-semibold tracking-wide text-slate-300">
                CRITÉRIOS POR SUBCATEGORIA
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-400">
                {rules.mandatorySubcategorySelections.map((rule) => (
                  <li key={rule.label} className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                    {rule.label}
                  </li>
                ))}
                {Object.entries(rules.minimumDistinctSubcategories).map(
                  ([categoryId, count]) => {
                    const category = INVESTMENT_MACRO_CATEGORIES.find(
                      (item) => item.id === categoryId,
                    );
                    return (
                      <li key={categoryId} className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                        Escolha pelo menos {count} subcategorias diferentes de{" "}
                        {category?.name}.
                      </li>
                    );
                  },
                )}
                {rules.requiresLiquidFixedIncome && (
                  <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                    Inclua pelo menos 1 investimento de Renda Fixa com liquidez.
                  </li>
                )}
                {profile === "conservador" && (
                  <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                    Indisponíveis: Ações, FIIs, ETFs, BDRs e Criptomoedas.
                  </li>
                )}
              </ul>
            </section>
          )}

          <section>
            <h3 className="text-xs font-semibold tracking-wide text-slate-300">
              LIMITES EDUCACIONAIS DE ALOCAÇÃO
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-400">
              <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                {profile
                  ? `O limite por ativo para este perfil é ${rules?.maxAssetConcentrationPercent}% do capital inicial.`
                  : "O limite por ativo varia de acordo com o perfil do participante."}
              </li>
              {profile === "conservador" && (
                <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                  O perfil Conservador não poderá investir em Renda Variável ou Criptomoedas.
                </li>
              )}
              {profile === "moderado" && (
                <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                  Limite futuro de 5% do patrimônio em Criptomoedas.
                </li>
              )}
              {profile === "arrojado" && (
                <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                  Limite futuro de 10% do patrimônio em Criptomoedas.
                </li>
              )}
              <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                Poupança não tem quantidade mínima obrigatória; manter dinheiro em caixa será permitido futuramente.
              </li>
              <li className="rounded-xl border border-white/[0.06] bg-[#081321]/70 px-3.5 py-3">
                Estas são regras educacionais da simulação. A alocação financeira será feita em uma etapa posterior.
              </li>
            </ul>
          </section>
        </div>
      </section>
    </div>
  );
}
