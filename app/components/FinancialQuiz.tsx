"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";
import {
  calculateQuizScore,
  FINANCIAL_QUIZ_QUESTIONS,
  getQuizOptions,
} from "../lib/financialQuiz";
import { useChallengeDraft } from "../lib/challenge-draft";

export default function FinancialQuiz({
  stage,
}: {
  stage: "inicial" | "final";
}) {
  const { draft, isHydrated, setDraft } = useChallengeDraft();
  const router = useRouter();
  const isFinal = stage === "final";
  const answers = isFinal ? draft.finalQuizAnswers : draft.initialQuizAnswers;
  const score = isFinal ? draft.finalQuizScore : draft.initialQuizScore;
  const isRpgJourneyActive =
    draft.rpgPortfolioInitialized ||
    draft.villageQuestCompleted ||
    draft.villageChallengeAnswers.length > 0 ||
    draft.fixedIncomeQuestCompleted ||
    draft.fixedIncomeChallengeAnswers.length > 0;
  const initialQuizNextRoute = isRpgJourneyActive ? "/missao" : "/mercado";
  const [reviewOpen, setReviewOpen] = useState(false);
  const questionSeed = draft.simulationState?.seed ?? "investlab-quiz-v1";
  const allAnswered = FINANCIAL_QUIZ_QUESTIONS.every(
    (question) => answers[question.id],
  );

  useEffect(() => {
    if (!isHydrated) return;
    if (isFinal && draft.initialQuizScore === null) {
      router.replace("/quiz/inicial");
    } else if (isFinal && !draft.simulationState) {
      router.replace("/simulacao");
    } else if (
      isFinal &&
      draft.simulationState &&
      draft.simulationState.currentPeriodIndex < 6
    ) {
      router.replace("/simulacao");
    } else if (
      isFinal &&
      isRpgJourneyActive &&
      draft.investorTowerChallengeAnswers.length < 5
    ) {
      router.replace("/torre-investidor");
    } else if (
      !isFinal &&
      draft.initialQuizScore !== null &&
      !reviewOpen
    ) {
      router.replace(initialQuizNextRoute);
    } else if (isFinal && draft.finalQuizScore !== null) {
      router.replace("/resultado");
    }
  }, [
    draft.initialQuizScore,
    draft.finalQuizScore,
    draft.investorTowerChallengeAnswers,
    draft.rpgPortfolioInitialized,
    draft.villageQuestCompleted,
    draft.villageChallengeAnswers,
    draft.fixedIncomeQuestCompleted,
    draft.fixedIncomeChallengeAnswers,
    isRpgJourneyActive,
    initialQuizNextRoute,
    draft.simulationState,
    isFinal,
    isHydrated,
    reviewOpen,
    router,
  ]);

  function chooseAnswer(questionId: string, optionId: string) {
    setDraft((current) =>
      isFinal
        ? {
            ...current,
            finalQuizAnswers: {
              ...current.finalQuizAnswers,
              [questionId]: optionId,
            },
          }
        : {
            ...current,
            initialQuizAnswers: {
              ...current.initialQuizAnswers,
              [questionId]: optionId,
            },
          },
    );
  }

  function submitQuiz() {
    if (!allAnswered) return;
    const finalScore = calculateQuizScore(answers);
    setReviewOpen(true);
    setDraft((current) =>
      isFinal
        ? { ...current, finalQuizScore: finalScore }
        : { ...current, initialQuizScore: finalScore },
    );
  }

  const learningGain =
    score !== null && draft.initialQuizScore !== null
      ? score - draft.initialQuizScore
      : null;

  return (
    <main className="min-h-screen bg-[#07111f] px-4 pb-10 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between border-b border-white/[0.08] py-4">
          <BrandLogo />
          <ThemeToggle />
        </header>

        <section className="pt-7 sm:pt-10">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-sky-300">
            {isFinal ? "REVISÃO DE APRENDIZADO" : "ANTES DE MONTAR SUA CARTEIRA"}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {isFinal ? "Quiz final de investimentos" : "Quiz inicial de investimentos"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Responda 10 perguntas sobre investimentos, diversificação, risco,
            juros compostos e inflação. Respostas erradas não impedem sua
            jornada.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {draft.initialQuizScore !== null && (
              <div className="rounded-xl border border-white/[0.08] bg-[#0c1929]/75 p-4">
                <p className="text-[10px] font-semibold tracking-wide text-slate-500">
                  PONTUAÇÃO INICIAL
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {draft.initialQuizScore}%
                </p>
              </div>
            )}
            {isFinal && learningGain !== null && (
              <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-4">
                <p className="text-[10px] font-semibold tracking-wide text-emerald-200">
                  EVOLUÇÃO DO APRENDIZADO
                </p>
                <p
                  className={`mt-1 text-2xl font-bold ${
                    learningGain >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {learningGain > 0 ? "+" : ""}
                  {learningGain} pontos percentuais
                </p>
              </div>
            )}
          </div>

          <form
            className="mt-6 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (score === null) submitQuiz();
            }}
          >
            {FINANCIAL_QUIZ_QUESTIONS.map((question, index) => {
              const selectedOption = answers[question.id];
              return (
                <fieldset
                  key={question.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5"
                >
                  <legend className="sr-only">
                    Pergunta {index + 1}: {question.prompt}
                  </legend>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-300">
                    {String(index + 1).padStart(2, "0")} · {question.topic}
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-white">
                    {question.prompt}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {getQuizOptions(question, isFinal ? questionSeed : "").map(
                      (option) => {
                        const isCorrect =
                          score !== null &&
                          isFinal &&
                          option.id === question.correctOptionId;
                        const isIncorrectSelection =
                          score !== null &&
                          isFinal &&
                          selectedOption === option.id &&
                          option.id !== question.correctOptionId;
                        return (
                          <label
                            key={option.id}
                            className={`flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs leading-5 transition ${
                              isCorrect
                                ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100"
                                : isIncorrectSelection
                                  ? "border-rose-300/25 bg-rose-300/[0.05] text-rose-100"
                                  : selectedOption === option.id
                                    ? "border-sky-300/30 bg-sky-300/[0.06] text-sky-100"
                                    : "border-white/[0.07] bg-white/[0.015] text-slate-300 hover:border-white/15"
                            } ${score !== null ? "cursor-default" : ""}`}
                          >
                            <input
                              className="mt-0.5 accent-sky-300"
                              type="radio"
                              name={`quiz-${stage}-${question.id}`}
                              value={option.id}
                              checked={selectedOption === option.id}
                              disabled={score !== null}
                              onChange={() =>
                                chooseAnswer(question.id, option.id)
                              }
                            />
                            <span>{option.text}</span>
                            {isCorrect && (
                              <span className="ml-auto shrink-0 font-semibold text-emerald-300">
                                Correta
                              </span>
                            )}
                          </label>
                        );
                      },
                    )}
                  </div>
                  {score !== null && isFinal && (
                    <p className="mt-3 rounded-lg border border-sky-300/10 bg-sky-300/[0.035] p-3 text-xs leading-5 text-slate-300">
                      <span className="font-semibold text-sky-200">
                        Aprendizado:{" "}
                      </span>
                      {question.explanation}
                    </p>
                  )}
                </fieldset>
              );
            })}

            {score === null ? (
              <div className="sticky bottom-3 flex flex-col gap-2 rounded-2xl border border-white/[0.08] bg-[#07111f]/95 p-3 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-400">
                  {Object.keys(answers).filter((key) =>
                    FINANCIAL_QUIZ_QUESTIONS.some(
                      (question) => question.id === key && answers[key],
                    ),
                  ).length}
                  /10 respondidas · seu progresso é salvo automaticamente.
                </p>
                <button
                  type="submit"
                  disabled={!allAnswered}
                  className="min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                >
                  Ver minha pontuação
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-5 sm:p-6">
                <p className="text-[10px] font-semibold tracking-wide text-emerald-200">
                  RESULTADO {isFinal ? "FINAL" : "INICIAL"}
                </p>
                <p className="mt-1 text-3xl font-bold text-white">{score}%</p>
                {!isFinal && (
                  <p className="mt-2 text-xs leading-5 text-slate-300">
                    Esta é sua referência inicial. As respostas corretas serão
                    explicadas após o quiz final.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      isFinal ? "/resultado" : initialQuizNextRoute,
                    )
                  }
                  className="mt-4 min-h-11 w-full rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-300 sm:w-auto"
                >
                  {isFinal
                    ? "Concluir e ver a cerimônia"
                    : isRpgJourneyActive
                      ? "Voltar ao mapa da jornada"
                      : "Continuar para o mercado"}
                </button>
              </div>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
