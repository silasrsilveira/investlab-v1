"use client";

import { useState } from "react";
import {
  INVESTMENT_MACRO_CATEGORIES,
  type InvestmentMacroCategoryId,
} from "../../lib/investment-categories";
import type { MissionValidation } from "../../types/investment";

interface MissionValidationPanelProps {
  validation: MissionValidation;
  onNavigate: (category: InvestmentMacroCategoryId) => void;
  onBuildPortfolio: () => void;
}

export default function MissionValidationPanel({
  validation,
  onNavigate,
  onBuildPortfolio,
}: MissionValidationPanelProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const pendingCategory = validation.categories.find(
    (category) => !category.blocked && category.remaining > 0,
  );
  const excessCategory = validation.categories.find(
    (category) => !category.blocked && category.excess > 0,
  );
  const pendingRequirement = validation.requirements.find(
    (requirement) => !requirement.fulfilled,
  );
  const requirementCategoryId =
    validation.profile === "conservador" ||
    pendingRequirement?.label.includes("Renda Fixa")
      ? "fixedIncome"
      : pendingRequirement?.label.includes("Renda Variável")
        ? "variableIncome"
        : null;
  const firstPendingCategory =
    pendingCategory?.id ??
    excessCategory?.id ??
    requirementCategoryId;

  function navigateToPendingCategory() {
    if (!firstPendingCategory) return;
    setDialogOpen(false);
    onNavigate(firstPendingCategory);
  }

  function buildPortfolio() {
    setDialogOpen(false);
    onBuildPortfolio();
  }

  return (
    <>
      <section
        aria-labelledby="mission-validation-title"
        className="mt-6 rounded-2xl border border-white/[0.08] bg-[#0c1929]/70 p-4 sm:p-5"
      >
        <h2
          id="mission-validation-title"
          className="text-sm font-semibold text-white"
        >
          Validação da missão
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {validation.categories.map((category) => (
            <li
              key={category.id}
              className={`rounded-xl border px-3 py-2.5 text-xs ${
                category.blocked
                  ? "border-white/[0.06] bg-white/[0.02] text-slate-500"
                  : category.complete
                    ? "border-emerald-300/20 bg-emerald-300/[0.05] text-emerald-200"
                    : "border-amber-300/20 bg-amber-300/[0.04] text-amber-200"
              }`}
            >
              <span className="font-semibold" aria-hidden="true">
                {category.blocked ? "—" : category.complete ? "✓" : "!"}
              </span>{" "}
              {category.name}:{" "}
              {category.blocked
                ? category.selected === 0
                  ? "não exigida"
                  : `${category.selected}/0`
                : `${category.selected}/${category.required}`}
              {!category.blocked && category.remaining > 0 && (
                <span className="mt-1 block pl-4">
                  Faltam {category.remaining}{" "}
                  {category.remaining === 1 ? "escolha" : "escolhas"}
                </span>
              )}
              {category.excess > 0 && (
                <span className="mt-1 block pl-4">
                  Remova {category.excess}{" "}
                  {category.excess === 1
                    ? "investimento excedente."
                    : "investimentos excedentes."}
                </span>
              )}
              {category.blocked && category.selected > 0 && (
                <span className="mt-1 block pl-4">
                  Esta categoria está indisponível para seu perfil.
                </span>
              )}
            </li>
          ))}
          {validation.requirements.map((requirement) => (
            <li
              key={requirement.label}
              className={`rounded-xl border px-3 py-2.5 text-xs ${
                requirement.fulfilled
                  ? "border-emerald-300/20 bg-emerald-300/[0.05] text-emerald-200"
                  : "border-amber-300/20 bg-amber-300/[0.04] text-amber-200"
              }`}
            >
              <span className="font-semibold" aria-hidden="true">
                {requirement.fulfilled ? "✓" : "!"}
              </span>{" "}
              {requirement.label}: {requirement.selected}/{requirement.required}
            </li>
          ))}
          <li
            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${
              validation.validTotal === validation.requiredTotal
                ? "border-emerald-300/20 bg-emerald-300/[0.05] text-emerald-200"
                : "border-amber-300/20 bg-amber-300/[0.04] text-amber-200"
            }`}
          >
            <span aria-hidden="true">
              {validation.validTotal === validation.requiredTotal ? "✓" : "!"}
            </span>{" "}
            Total válido: {validation.validTotal}/{validation.requiredTotal}
            {validation.overLimitTotal > 0 ? (
              <span className="mt-1 block pl-4">
                Remova {validation.overLimitTotal}{" "}
                {validation.overLimitTotal === 1
                  ? "investimento para não ultrapassar"
                  : "investimentos para não ultrapassar"}{" "}
                o limite de {validation.requiredTotal}.
              </span>
            ) : validation.remainingTotal > 0 ? (
              <span className="mt-1 block pl-4">
                Faltam {validation.remainingTotal}{" "}
                {validation.remainingTotal === 1 ? "escolha" : "escolhas"} para
                concluir sua missão.
              </span>
            ) : null}
            {!validation.complete &&
              validation.validTotal === validation.requiredTotal &&
              validation.requirements.some(
                (requirement) => !requirement.fulfilled,
              ) && (
                <span className="mt-1 block pl-4">
                  Complete os critérios específicos do seu perfil.
                </span>
              )}
          </li>
        </ul>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="mt-4 min-h-10 rounded-lg border border-sky-300/20 bg-sky-300/[0.06] px-4 text-xs font-semibold text-sky-200 transition hover:bg-sky-300/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
        >
          Validar minha seleção
        </button>
      </section>

      {dialogOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#020812]/80 p-0 backdrop-blur-sm sm:items-center sm:p-5">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="validation-dialog-title"
            className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1726] p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald-300">
                  VALIDAÇÃO DA CARTEIRA
                </p>
                <h2
                  id="validation-dialog-title"
                  className="mt-1 text-lg font-semibold text-white"
                >
                  {validation.complete
                    ? "Missão concluída!"
                    : "Validação da carteira"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                aria-label="Fechar validação"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
              >
                ×
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-300">
              {validation.complete
                ? "Você cumpriu os requisitos do perfil. Informe os valores iniciais e revise a carteira para começar a simulação."
                : validation.overLimitTotal > 0
                  ? `Sua seleção ultrapassa o limite de ${validation.requiredTotal}. Remova ${validation.overLimitTotal} ${
                      validation.overLimitTotal === 1
                        ? "investimento."
                        : "investimentos."
                    }`
                  : pendingCategory
                  ? `Você ainda precisa selecionar ${
                      pendingCategory.remaining
                    } ${
                      pendingCategory.remaining === 1
                        ? "investimento"
                        : "investimentos"
                    } em ${pendingCategory.name}.`
                    : "Sua seleção ainda não está completa."}
            </p>

            <ul className="mt-4 space-y-2">
              {validation.categories
                .filter((category) => !category.blocked)
                .map((category) => (
                  <li
                    key={category.id}
                    className={`rounded-xl border p-3 ${
                      category.complete
                        ? "border-emerald-300/20 bg-emerald-300/[0.05]"
                        : "border-amber-300/20 bg-amber-300/[0.04]"
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        category.complete
                          ? "text-emerald-200"
                          : "text-amber-200"
                      }`}
                    >
                      {category.complete ? "✓" : "!"} {category.name}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {category.selected}/{category.required}
                    </p>
                    {category.remaining > 0 && (
                      <p className="mt-1 text-xs text-amber-200">
                        Faltam {category.remaining}{" "}
                        {category.remaining === 1 ? "escolha." : "escolhas."}
                      </p>
                    )}
                    {category.excess > 0 && (
                      <p className="mt-1 text-xs text-amber-200">
                        Remova {category.excess}{" "}
                        {category.excess === 1
                          ? "investimento excedente."
                          : "investimentos excedentes."}
                      </p>
                    )}
                  </li>
                ))}
              {validation.requirements.map((requirement) => (
                <li
                  key={requirement.label}
                  className={`rounded-xl border p-3 ${
                    requirement.fulfilled
                      ? "border-emerald-300/20 bg-emerald-300/[0.05]"
                      : "border-amber-300/20 bg-amber-300/[0.04]"
                  }`}
                >
                  <div
                    className={`text-xs font-semibold ${
                      requirement.fulfilled
                        ? "text-emerald-200"
                        : "text-amber-200"
                    }`}
                  >
                    {requirement.fulfilled ? "✓" : "!"} {requirement.label}
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {requirement.selected} de {requirement.required} concluídos
                  </p>
                  {!requirement.fulfilled && (
                    <p className="mt-1 text-xs text-amber-200">
                      Faltam {requirement.required - requirement.selected}{" "}
                      {requirement.required - requirement.selected === 1
                        ? "escolha."
                        : "escolhas."}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            <div
              className={`mt-3 rounded-xl border p-3 text-xs font-semibold ${
                validation.validTotal === validation.requiredTotal
                  ? "border-emerald-300/20 bg-emerald-300/[0.05] text-emerald-200"
                  : "border-amber-300/20 bg-amber-300/[0.04] text-amber-200"
              }`}
            >
              Total válido: {validation.validTotal}/{validation.requiredTotal}
              {validation.overLimitTotal > 0 &&
                ` · ${validation.selectedTotal} selecionados`}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {validation.complete ? (
                <>
                  <button
                    type="button"
                    onClick={() => setDialogOpen(false)}
                    className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.04]"
                  >
                    Revisar seleção
                  </button>
                  <button
                    type="button"
                    onClick={buildPortfolio}
                    className="min-h-10 rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] transition hover:bg-emerald-300"
                  >
                    Revisar carteira e iniciar
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setDialogOpen(false)}
                    className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.04]"
                  >
                    Continuar escolhendo
                  </button>
                  {firstPendingCategory && (
                    <button
                      type="button"
                      onClick={navigateToPendingCategory}
                      className="min-h-10 rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f] transition hover:bg-emerald-300"
                    >
                      {pendingCategory || excessCategory
                        ? "Explorar "
                        : "Ir para "}
                      {INVESTMENT_MACRO_CATEGORIES.find(
                        (category) => category.id === firstPendingCategory,
                      )?.name ?? "categoria pendente"}
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
