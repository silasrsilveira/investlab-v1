"use client";

import Link from "next/link";
import { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { PLAYER_AVATARS } from "../components/PlayerProfile";
import ThemeToggle from "../components/ThemeToggle";
import { useChallengeDraft } from "../lib/challenge-draft";
import { PLAYER_LEVELS } from "../lib/playerLevels";
import {
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";
import { initializeJourneyPortfolio } from "../lib/stockCityTrading";

const CHALLENGES = [
  {
    id: "save-or-invest",
    title: "Poupar ou investir?",
    dialogue:
      "Você quer guardar dinheiro para uma emergência. Qual escolha combina mais com esse objetivo?",
    options: [
      "Deixar uma reserva acessível e investir o restante conforme o prazo.",
      "Investir todo o capital em algo sem poder retirar por dez anos.",
      "Gastar parte da reserva para aumentar a rentabilidade.",
    ],
    correctIndex: 0,
    feedback:
      "Exato! Poupar cria uma reserva acessível. Investir busca fazer o dinheiro crescer por prazos e riscos adequados ao objetivo.",
  },
  {
    id: "risk-return",
    title: "Risco e rentabilidade",
    dialogue:
      "Uma oportunidade promete muito retorno, mas pode oscilar bastante. O que essa promessa indica?",
    options: [
      "Que o lucro é garantido.",
      "Que maior retorno potencial costuma exigir maior risco e exige análise.",
      "Que risco e rentabilidade não têm relação.",
    ],
    correctIndex: 1,
    feedback:
      "Isso mesmo. Rentabilidade potencial e risco caminham juntos; nenhuma promessa deve dispensar análise ou ignorar perdas possíveis.",
  },
  {
    id: "inflation",
    title: "O efeito da inflação",
    dialogue:
      "Sua reserva de R$ 1.000 rende 2%, mas os preços sobem 5% no ano. O que acontece com seu poder de compra?",
    options: [
      "Aumenta 7%, porque todos os números são somados.",
      "Não muda, pois dinheiro guardado nunca perde valor.",
      "Diminui: a inflação consumiu mais do que o rendimento entregou.",
    ],
    correctIndex: 2,
    feedback:
      "Correto! Mesmo com rendimento positivo, o poder de compra caiu porque os preços subiram mais rapidamente que o seu dinheiro.",
  },
] as const;

const HISTORY = [
  "Uma mensagem chegou à aldeia: você recebeu um capital fictício para proteger e fazer crescer.",
  "Mestre Capital o convida a atravessar três portões. Cada decisão revela um princípio essencial.",
];

export default function InvestorVillagePage() {
  const { draft, setDraft } = useChallengeDraft();
  const completedIds = draft.villageChallengeAnswers;
  const firstIncomplete = CHALLENGES.findIndex(
    (challenge) => !completedIds.includes(challenge.id),
  );
  const [challengeIndex, setChallengeIndex] = useState(
    firstIncomplete >= 0 ? firstIncomplete : CHALLENGES.length - 1,
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showIntro, setShowIntro] = useState(completedIds.length === 0);
  const challenge = CHALLENGES[challengeIndex];
  const isCorrect = selectedIndex === challenge.correctIndex;
  const isComplete = draft.villageQuestCompleted;
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const level = PLAYER_LEVELS.reduce(
    (current, candidate) =>
      draft.xp >= candidate.minXp ? candidate : current,
    PLAYER_LEVELS[0],
  );
  const capital = draft.classroomSettings
    ? draft.classroomSettings.initialCapitalCents / 100
    : Number(draft.customCapital) || 1000;

  function selectAnswer(index: number) {
    setSelectedIndex(index);
    setDraft((current) => {
      const withAttempt = completedIds.includes(challenge.id)
        ? current
        : recordFirstAttempt(
            current,
            `village:${challenge.id}` as RpgFirstAttemptId,
            index === challenge.correctIndex,
          );
      if (index !== challenge.correctIndex) return withAttempt;
      const answers = withAttempt.villageChallengeAnswers.includes(challenge.id)
        ? withAttempt.villageChallengeAnswers
        : [...withAttempt.villageChallengeAnswers, challenge.id];
      return {
        ...withAttempt,
        villageChallengeAnswers: answers,
        villageQuestCompleted: answers.length === CHALLENGES.length,
      };
    });
  }

  function nextChallenge() {
    setSelectedIndex(null);
    setChallengeIndex((current) =>
      Math.min(current + 1, CHALLENGES.length - 1),
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <header className="border-b border-white/[0.08] bg-[#081321]/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:inline">
              {draft.xp.toLocaleString("pt-BR")} XP · {level.name}
            </span>
            <ThemeToggle />
            <Link
              href="/turma"
              className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]"
            >
              Mapa
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="mb-6 grid gap-4 rounded-3xl border border-emerald-300/20 bg-gradient-to-br from-emerald-300/[0.08] via-[#0c1929] to-sky-300/[0.05] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-300">
              REGIÃO 01 · VILA DO INVESTIDOR
            </p>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Os primeiros passos do capital
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Você recebeu{" "}
              <strong className="text-emerald-200">
                {capital.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </strong>{" "}
              fictícios. Seu objetivo é aprender a administrá-los antes de
              explorar o restante do mundo financeiro.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
            <span className="text-3xl" aria-label="Seu avatar">
              {avatar.emoji}
            </span>
            <div>
              <p className="text-xs font-semibold text-white">
                {draft.codename.trim() || draft.name || "Investidor"}
              </p>
              <p className="text-[11px] text-slate-400">
                {completedIds.length}/{CHALLENGES.length} desafios
              </p>
            </div>
          </div>
        </section>

        <div className="mb-6 flex gap-2" aria-label="Progresso da Vila">
          {CHALLENGES.map((item, index) => {
            const completed = completedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`h-2 flex-1 rounded-full ${
                  completed
                    ? "bg-emerald-300"
                    : index === challengeIndex
                      ? "bg-sky-300"
                      : "bg-white/10"
                }`}
                title={`${item.title}: ${completed ? "concluído" : "pendente"}`}
              />
            );
          })}
        </div>

        {showIntro ? (
          <section className="overflow-hidden rounded-3xl border border-amber-300/20 bg-[#0c1929] shadow-2xl shadow-black/20">
            <div className="grid lg:grid-cols-[260px_1fr]">
              <div className="flex flex-col items-center justify-center bg-gradient-to-b from-amber-300/10 to-transparent p-8 text-center">
                <div
                  className="flex size-32 items-center justify-center rounded-full border border-amber-200/30 bg-amber-300/10 text-7xl"
                  aria-label="Mestre Capital"
                >
                  🧙
                </div>
                <p className="mt-4 text-sm font-bold text-amber-100">
                  Mestre Capital
                </p>
                <p className="text-[11px] text-slate-500">Guia da Vila</p>
              </div>
              <div className="p-6 sm:p-9">
                <p className="text-[10px] font-bold tracking-[0.18em] text-amber-300">
                  O INÍCIO DA AVENTURA
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  “Todo grande investidor começa com boas perguntas.”
                </h2>
                <div className="mt-5 space-y-3">
                  {HISTORY.map((line) => (
                    <p key={line} className="text-sm leading-6 text-slate-300">
                      {line}
                    </p>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const classroom = draft.classroomSettings;
                    if (classroom) {
                      setDraft((current) => ({
                        ...current,
                        simulationState: initializeJourneyPortfolio(
                          current.simulationState,
                          classroom,
                        ),
                        rpgPortfolioInitialized: true,
                      }));
                    }
                    setShowIntro(false);
                  }}
                  className="mt-7 min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-[#07111f] hover:bg-emerald-300"
                >
                  Começar os desafios
                </button>
              </div>
            </div>
          </section>
        ) : isComplete ? (
          <section className="rounded-3xl border border-emerald-300/25 bg-emerald-300/[0.06] p-7 text-center sm:p-10">
            <div className="mx-auto text-7xl" aria-hidden="true">
              🏆
            </div>
            <p className="mt-5 text-[10px] font-bold tracking-[0.2em] text-emerald-300">
              VILA CONCLUÍDA
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              Os fundamentos agora fazem parte da sua jornada!
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Você recebeu XP, concluiu a missão da Vila e abriu o caminho para
              a Fortaleza da Renda Fixa.
            </p>
            <Link
              href="/turma"
              className="mt-7 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-400 px-6 text-sm font-bold text-[#07111f] hover:bg-emerald-300"
            >
              Voltar ao mapa
            </Link>
          </section>
        ) : (
          <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5 sm:p-8">
            <div className="flex items-start gap-4 rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-4">
              <span className="text-4xl" aria-hidden="true">
                🧙
              </span>
              <div>
                <p className="text-xs font-bold text-amber-200">
                  Mestre Capital
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-200">
                  {challenge.dialogue}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[10px] font-bold tracking-[0.18em] text-sky-300">
                DESAFIO {challengeIndex + 1} DE {CHALLENGES.length}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                {challenge.title}
              </h2>
              <div className="mt-4 grid gap-3">
                {challenge.options.map((option, index) => {
                  const selected = selectedIndex === index;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isCorrect}
                      onClick={() => selectAnswer(index)}
                      className={`min-h-14 rounded-xl border px-4 py-3 text-left text-sm leading-6 transition disabled:cursor-default ${
                        selected && isCorrect
                          ? "border-emerald-300/50 bg-emerald-300/[0.1] text-emerald-100"
                          : selected
                            ? "border-amber-300/40 bg-amber-300/[0.08] text-amber-100"
                            : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-sky-300/35 hover:bg-sky-300/[0.04]"
                      }`}
                    >
                      <span className="mr-3 font-bold text-slate-500">
                        {String.fromCharCode(65 + index)}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {selectedIndex !== null && (
                <div
                  role="status"
                  className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${
                    isCorrect
                      ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100"
                      : "border-amber-300/25 bg-amber-300/[0.06] text-amber-100"
                  }`}
                >
                  <strong>
                    {isCorrect ? "Muito bem! " : "Quase lá! "}
                  </strong>
                  {isCorrect
                    ? challenge.feedback
                    : "Essa escolha não atende ao objetivo. Pense novamente — você pode tentar quantas vezes precisar, sem perder XP."}
                </div>
              )}

              {isCorrect && !isComplete && (
                <button
                  type="button"
                  onClick={nextChallenge}
                  className="mt-5 min-h-11 rounded-xl bg-sky-400 px-5 text-sm font-bold text-[#07111f] hover:bg-sky-300"
                >
                  Próximo desafio
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
