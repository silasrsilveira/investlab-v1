"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { PLAYER_AVATARS } from "../components/PlayerProfile";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { useChallengeDraft } from "../lib/challenge-draft";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import {
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";

const MISSION_IDS = [
  "CDB-NVA-27",
  "LCI-ALV-28",
  "LCA-SOL-31",
] as const;
const CHALLENGE_IDS = ["interest", "compare", "liquidity", "allocation"] as const;
const FICTITIOUS_BUDGET_CENTS = 2_000_000;

const OPTIONS = {
  interest: [
    "Nos juros simples, os rendimentos passam a render sobre eles mesmos.",
    "Nos juros compostos, cada período incorpora os rendimentos anteriores.",
    "Juros simples e compostos sempre produzem o mesmo resultado.",
  ],
  compare: [
    "CDB Nuvem Azul 2027, por combinar liquidez diária com a reserva.",
    "LCI Alvorada 2028, mesmo sem acesso imediato ao dinheiro.",
    "LCA Sol Nascente 2031, por ter o prazo mais longo.",
  ],
  liquidity: [
    "Liquidez diária permite resgatar quando precisar; carência limita e vencimento encerra o contrato.",
    "Vencimento é a taxa e carência é o imposto.",
    "Liquidez, carência e vencimento são sinônimos.",
  ],
} as const;

export default function FixedIncomeFortressPage() {
  const { draft, setDraft } = useChallengeDraft();
  const completed = draft.fixedIncomeChallengeAnswers;
  const firstIncomplete = CHALLENGE_IDS.findIndex(
    (id) => !completed.includes(id),
  );
  const [step, setStep] = useState(firstIncomplete >= 0 ? firstIncomplete : 3);
  const [selected, setSelected] = useState<number | null>(null);
  const [allocationError, setAllocationError] = useState("");
  const [showAllocationResult, setShowAllocationResult] = useState(false);
  const assets = useMemo(
    () =>
      MISSION_IDS.map((code) =>
        INVESTMENTS.find((investment) => investment.code === code),
      ).filter((asset) => asset !== undefined),
    [],
  );
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const availableBudgetCents = Math.min(
    FICTITIOUS_BUDGET_CENTS,
    draft.classroomSettings?.initialCapitalCents ?? FICTITIOUS_BUDGET_CENTS,
  );
  const allocations = Object.fromEntries(
    assets.map((asset) => [
      asset.id,
      draft.fixedIncomeAllocations[asset.id] ?? "",
    ]),
  );
  const allocationTotalCents = Object.values(allocations).reduce(
    (total, value) => total + Math.max(0, Number(value) || 0) * 100,
    0,
  );
  const isComplete = draft.fixedIncomeQuestCompleted;
  const currentId = CHALLENGE_IDS[step];
  const correctOption = step === 0 ? 1 : step === 1 ? 0 : 0;
  const isCorrect = selected === correctOption;

  function answer(index: number) {
    setSelected(index);
    setDraft((current) => {
      const withAttempt = current.fixedIncomeChallengeAnswers.includes(currentId)
        ? current
        : recordFirstAttempt(
            current,
            `fortress:${currentId}` as RpgFirstAttemptId,
            index === correctOption,
          );
      if (index !== correctOption) return withAttempt;
      const answers = withAttempt.fixedIncomeChallengeAnswers.includes(currentId)
        ? withAttempt.fixedIncomeChallengeAnswers
        : [...withAttempt.fixedIncomeChallengeAnswers, currentId];
      return {
        ...withAttempt,
        fixedIncomeChallengeAnswers: answers,
        fixedIncomeQuestCompleted: answers.length === CHALLENGE_IDS.length,
      };
    });
  }

  function confirmAllocation() {
    const cdbCents =
      (Number(allocations["cdb-nva-27"]) || 0) * 100;
    const lciCents =
      (Number(allocations["lci-alv-28"]) || 0) * 100;
    const lcaCents =
      (Number(allocations["lca-sol-31"]) || 0) * 100;
    const valid =
      allocationTotalCents === availableBudgetCents &&
      cdbCents >= availableBudgetCents * 0.4 &&
      lciCents > 0 &&
      lcaCents > 0;
    setShowAllocationResult(true);
    if (!valid) {
      setDraft((current) =>
        current.fixedIncomeChallengeAnswers.includes("allocation")
          ? current
          : recordFirstAttempt(current, "fortress:allocation", false),
      );
      setAllocationError(
        "Revise o plano: use todo o orçamento didático, mantenha pelo menos 40% na reserva de liquidez diária e distribua o restante entre os objetivos de médio e longo prazo.",
      );
      return;
    }
    setAllocationError("");
    setDraft((current) => {
      const withAttempt = recordFirstAttempt(
        current,
        "fortress:allocation",
        true,
      );
      const answers = withAttempt.fixedIncomeChallengeAnswers.includes(
        "allocation",
      )
        ? withAttempt.fixedIncomeChallengeAnswers
        : [...withAttempt.fixedIncomeChallengeAnswers, "allocation"];
      return {
        ...withAttempt,
        fixedIncomeChallengeAnswers: answers,
        fixedIncomeQuestCompleted: answers.length === CHALLENGE_IDS.length,
      };
    });
  }

  function advance() {
    setSelected(null);
    setShowAllocationResult(false);
    setAllocationError("");
    setStep((value) => Math.min(value + 1, CHALLENGE_IDS.length - 1));
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <header className="border-b border-white/[0.08] bg-[#081321]/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/turma" className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]">
              Mapa
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="rounded-3xl border border-sky-300/20 bg-gradient-to-br from-sky-300/[0.09] via-[#0c1929] to-violet-300/[0.05] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-sky-300">REGIÃO 02 · FORTALEZA DA RENDA FIXA</p>
              <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">A guarda dos juros</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Você precisa administrar um orçamento didático de{" "}
                <strong className="text-sky-200">{formatCurrencyFromCents(availableBudgetCents)}</strong>.
                Os valores representam parte do capital disponível e não criam saldo adicional.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
              <span className="text-3xl">{avatar.emoji}</span>
              <div>
                <p className="text-xs font-semibold text-white">{completed.length}/{CHALLENGE_IDS.length} desafios</p>
                <p className="text-[11px] text-slate-400">{draft.xp.toLocaleString("pt-BR")} XP</p>
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-2" aria-label="Progresso da Fortaleza">
            {CHALLENGE_IDS.map((id, index) => (
              <span key={id} className={`h-2 flex-1 rounded-full ${completed.includes(id) ? "bg-emerald-300" : index === step ? "bg-sky-300" : "bg-white/10"}`} />
            ))}
          </div>
        </section>

        {isComplete ? (
          <section className="mt-6 rounded-3xl border border-emerald-300/25 bg-emerald-300/[0.06] p-8 text-center">
            <div className="text-7xl" aria-hidden="true">🏰</div>
            <p className="mt-5 text-[10px] font-bold tracking-[0.2em] text-emerald-300">FORTALEZA CONQUISTADA</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Seu plano de renda fixa está protegido!</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Você conciliou rendimento, liquidez e objetivos. A Cidade da Bolsa agora está desbloqueada.
            </p>
            <Link href="/turma" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-6 text-sm font-bold text-[#07111f] hover:bg-emerald-300">
              Voltar ao mapa
            </Link>
          </section>
        ) : (
          <section className="mt-6 rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5 sm:p-8">
            <div className="flex gap-4 rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-4">
              <span className="text-4xl" aria-hidden="true">🛡️</span>
              <div>
                <p className="text-xs font-bold text-amber-200">Guardião dos Juros</p>
                <p className="mt-1 text-sm leading-6 text-slate-200">
                  {step === 0 && "A muralha cresce com decisões coerentes. Primeiro, conte-me como os juros trabalham."}
                  {step === 1 && "Uma despesa pode surgir amanhã. Compare estes ativos fictícios e preserve sua reserva."}
                  {step === 2 && "Taxa alta não basta se o dinheiro estiver preso. Decifre liquidez, carência e vencimento."}
                  {step === 3 && "Agora distribua o orçamento entre uma reserva e dois objetivos com prazos diferentes."}
                </p>
              </div>
            </div>

            {step === 0 && (
              <Challenge
                number={1}
                title="Juros simples e compostos"
                prompt="Você aplica R$ 10.000 por dois anos a 10% ao ano. O que diferencia os resultados?"
                options={OPTIONS.interest}
                selected={selected}
                correct={correctOption}
                feedback="Isso! Nos compostos, os rendimentos do primeiro ano também passam a render. Após dois anos, R$ 12.100 supera os R$ 12.000 dos juros simples."
                onSelect={answer}
              />
            )}

            {step === 1 && (
              <div className="mt-6">
                <p className="text-[10px] font-bold tracking-[0.18em] text-sky-300">DESAFIO 2 DE 4</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Compare CDB, LCI e LCA</h2>
                <p className="mt-2 text-sm text-slate-400">Qual produto atende melhor à reserva que pode ser usada a qualquer momento?</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {assets.map((asset, index) => (
                    <button key={asset.id} type="button" onClick={() => answer(index)} className={`rounded-2xl border p-4 text-left transition ${selected === index ? index === 0 ? "border-emerald-300/50 bg-emerald-300/[0.08]" : "border-amber-300/35 bg-amber-300/[0.06]" : "border-white/10 bg-white/[0.02] hover:border-sky-300/30"}`}>
                      <p className="text-xs font-bold text-white">{asset.name}</p>
                      <dl className="mt-3 space-y-2">
                        {asset.summary.map((metric) => (
                          <div key={metric.label}>
                            <dt className="text-[10px] text-slate-500">{metric.label}</dt>
                            <dd className="text-xs text-slate-200">{metric.value}</dd>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-3 text-[10px] text-slate-500">
                        {asset.subcategory === "LCI e LCA" ? "Isento na simulação · risco do emissor" : "IR regressivo simulado · risco do emissor"}
                      </p>
                    </button>
                  ))}
                </div>
                <Feedback selected={selected} correct={correctOption} feedback="A escolha certa é a CDB diária: o acesso imediato favorece uma reserva. LCI e LCA podem ser isentas, mas prazo, emissor e liquidez precisam entrar na decisão." />
              </div>
            )}

            {step === 2 && (
              <Challenge
                number={3}
                title="Liquidez, carência e vencimento"
                prompt="O que muda quando você precisa do dinheiro antes do prazo?"
                options={OPTIONS.liquidity}
                selected={selected}
                correct={correctOption}
                feedback="Correto. Liquidez define a possibilidade de resgate; carência impõe espera; vencimento é o fim do contrato. Um título preso pode ter oscilação de preço se for vendido antes."
                onSelect={answer}
              />
            )}

            {step === 3 && (
              <div className="mt-6">
                <p className="text-[10px] font-bold tracking-[0.18em] text-sky-300">DESAFIO 4 DE 4</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Investir conforme os objetivos</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Separe parte em reserva imediata, outra para um objetivo de médio prazo e o restante para longo prazo. Total disponível: {formatCurrencyFromCents(availableBudgetCents)}.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {assets.map((asset, index) => (
                    <label key={asset.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                      <span className="block text-xs font-bold text-white">{asset.name}</span>
                      <span className="mt-1 block text-[10px] text-slate-500">{["Reserva imediata", "Médio prazo · carência possível", "Longo prazo · avaliar vencimento"][index]}</span>
                      <span className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 bg-[#081321] px-3">
                        <span className="text-xs text-slate-500">R$</span>
                        <input
                          type="number"
                          min="0"
                          step="100"
                          inputMode="decimal"
                          value={allocations[asset.id]}
                          onChange={(event) => {
                            setShowAllocationResult(false);
                            setDraft((current) => ({
                              ...current,
                              fixedIncomeAllocations: {
                                ...current.fixedIncomeAllocations,
                                [asset.id]: event.target.value,
                              },
                            }));
                          }}
                          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none"
                        />
                      </span>
                    </label>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] p-3">
                  <p className="text-xs text-slate-400">Total distribuído</p>
                  <p className={`text-sm font-bold ${allocationTotalCents === availableBudgetCents ? "text-emerald-300" : "text-amber-200"}`}>{formatCurrencyFromCents(allocationTotalCents)}</p>
                </div>
                <button type="button" onClick={confirmAllocation} className="mt-5 min-h-11 rounded-xl bg-sky-400 px-5 text-sm font-bold text-[#07111f] hover:bg-sky-300">
                  Confirmar plano
                </button>
                {showAllocationResult && (
                  <div role="status" className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${allocationError ? "border-amber-300/25 bg-amber-300/[0.06] text-amber-100" : "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100"}`}>
                    {allocationError || "Plano aprovado! Você preservou uma reserva de liquidez e vinculou o restante a prazos distintos. Em reais, rendimentos variam; aqui a lição é combinar cada aplicação ao objetivo."}
                  </div>
                )}
              </div>
            )}

            {currentId !== "allocation" && isCorrect && (
              <button type="button" onClick={advance} className="mt-5 min-h-11 rounded-xl bg-sky-400 px-5 text-sm font-bold text-[#07111f] hover:bg-sky-300">
                Próximo desafio
              </button>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function Challenge({
  number,
  title,
  prompt,
  options,
  selected,
  correct,
  feedback,
  onSelect,
}: {
  number: number;
  title: string;
  prompt: string;
  options: readonly string[];
  selected: number | null;
  correct: number;
  feedback: string;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="mt-6">
      <p className="text-[10px] font-bold tracking-[0.18em] text-sky-300">DESAFIO {number} DE 4</p>
      <h2 className="mt-1 text-xl font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">{prompt}</p>
      <div className="mt-4 grid gap-3">
        {options.map((option, index) => (
          <button key={option} type="button" onClick={() => onSelect(index)} className={`min-h-14 rounded-xl border px-4 py-3 text-left text-sm leading-6 transition ${selected === index ? index === correct ? "border-emerald-300/50 bg-emerald-300/[0.09] text-emerald-100" : "border-amber-300/35 bg-amber-300/[0.06] text-amber-100" : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-sky-300/35"}`}>
            <span className="mr-3 font-bold text-slate-500">{String.fromCharCode(65 + index)}</span>{option}
          </button>
        ))}
      </div>
      <Feedback selected={selected} correct={correct} feedback={feedback} />
    </div>
  );
}

function Feedback({
  selected,
  correct,
  feedback,
}: {
  selected: number | null;
  correct: number;
  feedback: string;
}) {
  if (selected === null) return null;
  const isCorrect = selected === correct;
  return (
    <div role="status" className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${isCorrect ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100" : "border-amber-300/25 bg-amber-300/[0.06] text-amber-100"}`}>
      <strong>{isCorrect ? "Muito bem! " : "Ainda não. "}</strong>
      {isCorrect ? feedback : "Releia os indicadores e tente outra decisão. Não há perda de XP ou penalidade."}
    </div>
  );
}
