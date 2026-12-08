"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import InvestorCard from "../components/InvestorCard";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  getCompletedJourneyMissions,
  JOURNEY_REGIONS,
} from "../lib/missionCampaign";
import { createJourneyReport } from "../lib/journeyReport";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";
import {
  getCapitalAllocationProgress,
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";
import { getPortfolioInvestments } from "../lib/simulationEngine";
import { PLAYER_LEVELS } from "../components/PlayerProfile";
import type { JourneyReport } from "../types/report";

const COUNCIL_SESSIONS = [
  {
    id: "diversification",
    member: "Dra. Helena",
    role: "Conselheira de alocação",
    focus: "Diversificação da carteira",
  },
  {
    id: "concentration",
    member: "Dr. Raul",
    role: "Conselheiro de riscos",
    focus: "Gestão de riscos",
  },
  {
    id: "crisis",
    member: "Comandante Irene",
    role: "Conselheira de cenários",
    focus: "Decisões durante crises",
  },
  {
    id: "compound-interest",
    member: "Sr. Bento",
    role: "Conselheiro patrimonial",
    focus: "Evolução patrimonial",
  },
  {
    id: "long-term",
    member: "Prof. Lia",
    role: "Conselheira de aprendizagem",
    focus: "Aprendizados da jornada",
  },
] as const;

interface CouncilDialogue {
  label: string;
  response: string;
}

interface CouncilSession {
  id: (typeof COUNCIL_SESSIONS)[number]["id"];
  member: string;
  role: string;
  focus: string;
  opening: string;
  dialogues: CouncilDialogue[];
}

function buildCouncilSessions(report: JourneyReport): CouncilSession[] {
  const leadingCategory = [...report.categories]
    .filter((category) => category.finalCents > 0)
    .sort((first, second) => second.finalCents - first.finalCents)[0];
  const latestEvent = report.events.at(-1);
  const latestDecision = report.decisions.at(-1);
  const learningGain = report.quiz.learningGainPoints;
  const councilFacts = [
    `A categoria com maior valor final foi ${leadingCategory?.name ?? "Caixa"}, com ${formatCurrencyFromCents(leadingCategory?.finalCents ?? report.cashCents)}. A concentração máxima em um único ativo foi ${formatPercentage(report.maxIndividualConcentrationPercent)}.`,
    `A maior queda registrada foi ${report.drawdown.percent.toFixed(1).replace(".", ",")}%, do pico de ${formatCurrencyFromCents(report.drawdown.peakCents)} ao menor ponto de ${formatCurrencyFromCents(report.drawdown.troughCents)}.`,
    latestEvent
      ? `O último evento registrado foi “${latestEvent.event.title}” (${latestEvent.periodLabel}); o patrimônio observado passou de ${formatCurrencyFromCents(latestEvent.beforeCents)} para ${formatCurrencyFromCents(latestEvent.afterCents)}.`
      : `Não há eventos com impacto registrado para comparar. Foram anotadas ${report.operationsDuringNegativePeriods} operações em períodos negativos.`,
    `O patrimônio passou de ${formatCurrencyFromCents(report.initialCapitalCents)} para ${formatCurrencyFromCents(report.finalPatrimonyCents)}, uma variação registrada de ${report.returnPercent >= 0 ? "+" : ""}${formatPercentage(report.returnPercent)}.`,
    report.quiz.initialScore !== null && report.quiz.finalScore !== null
      ? `A pontuação do quiz passou de ${report.quiz.initialScore}% para ${report.quiz.finalScore}%, evolução de ${learningGain === null ? "não calculada" : `${learningGain > 0 ? "+" : ""}${learningGain} pontos percentuais`}.`
      : "O quiz inicial e o final registram a evolução do conhecimento; o resultado é uma referência educativa, não uma medida completa do aprendizado.",
  ];

  return COUNCIL_SESSIONS.map((session, index) => {
    const shared = {
      ...session,
      opening: `O Conselho vai examinar ${session.focus.toLowerCase()} a partir dos registros reais da sua jornada.`,
    };
    if (index === 0) {
      return {
        ...shared,
        dialogues: [
          {
            label: "Ver a distribuição por categoria",
            response: councilFacts[0],
          },
          {
            label: "Rever a concentração individual",
            response: `A concentração máxima registrada foi ${formatPercentage(report.maxIndividualConcentrationPercent)}. Esse dado mostra exposição observada e não prevê retornos futuros.`,
          },
        ],
      };
    }
    if (index === 1) {
      return {
        ...shared,
        dialogues: [
          {
            label: "Examinar a maior queda",
            response: councilFacts[1],
          },
          {
            label: "Conferir a liquidez observada",
            response: `O caixa variou entre ${formatCurrencyFromCents(report.lowestCashCents)} e ${formatCurrencyFromCents(report.highestCashCents)}. Compare essa faixa com as necessidades de liquidez do seu plano.`,
          },
        ],
      };
    }
    if (index === 2) {
      return {
        ...shared,
        dialogues: [
          {
            label: "Rever o evento econômico mais recente",
            response: councilFacts[2],
          },
          {
            label: "Consultar a última decisão registrada",
            response: latestDecision
              ? `Em ${latestDecision.periodLabel}, sua decisão foi “${latestDecision.type}”${latestDecision.eventTitle ? ` diante de “${latestDecision.eventTitle}”` : ""}. O registro mostra a escolha feita, sem classificá-la como ganho ou perda por si só.`
              : "Não há decisões de negociação registradas nesta jornada. O Conselho considera somente o histórico disponível.",
          },
        ],
      };
    }
    if (index === 3) {
      return {
        ...shared,
        dialogues: [
          {
            label: "Comparar patrimônio inicial e final",
            response: councilFacts[3],
          },
          {
            label: "Ler a trajetória período a período",
            response: "A linha abaixo usa os snapshots reais registrados ao longo da simulação; não projeta valores futuros.",
          },
        ],
      };
    }
    return {
      ...shared,
      dialogues: [
        {
          label: "Comparar as pontuações dos quizzes",
          response: councilFacts[4],
        },
        {
          label: "Rever o que a jornada mediu",
          response: `A jornada reuniu decisões registradas, exposição, quedas e ${report.buyCount + report.sellCount + report.holdCount} operações. Use esses dados junto com o quiz para refletir sobre seus próximos passos.`,
        },
      ],
    };
  });
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 break-words text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

export default function InvestorTowerPage() {
  const { draft, setDraft } = useChallengeDraft();
  const simulation = draft.simulationState;
  const capitalProgress = getCapitalAllocationProgress(
    simulation,
    draft.capitalAllocationPeakCents,
  );
  const completedAnswers = draft.investorTowerChallengeAnswers;
  const isSimulationComplete =
    !!simulation &&
    simulation.currentPeriodIndex >= 6 &&
    simulation.history.some((snapshot) => snapshot.periodIndex >= 6);

  const trackedInvestments = useMemo(() => {
    const trackedIds = new Set(
      simulation?.history.at(-1)?.assets.map((asset) => asset.investmentId) ??
        draft.selectedInvestmentIds,
    );
    return INVESTMENTS.filter((investment) => trackedIds.has(investment.id));
  }, [draft.selectedInvestmentIds, simulation]);
  const investments = useMemo(
    () =>
      getPortfolioInvestments(
        simulation,
        trackedInvestments,
        draft.selectedInvestmentIds,
      ),
    [draft.selectedInvestmentIds, simulation, trackedInvestments],
  );
  const report = useMemo(() => {
    if (!simulation?.history.length) return null;
    return createJourneyReport({
      state: simulation,
      participantName: draft.name,
      profile: draft.profile,
      investments,
      quizResults: {
        initialScore: draft.initialQuizScore,
        finalScore: draft.finalQuizScore,
      },
    });
  }, [
    draft.finalQuizScore,
    draft.initialQuizScore,
    draft.name,
    draft.profile,
    investments,
    simulation,
  ]);
  const completedMissions = getCompletedJourneyMissions(draft);
  const councilSessions = useMemo(
    () => report ? buildCouncilSessions(report) : [],
    [report],
  );
  const level = PLAYER_LEVELS.reduce(
    (current, item, index) => (draft.xp >= item.minXp ? index : current),
    0,
  );
  const challengeProgress = `${completedAnswers.length}/${COUNCIL_SESSIONS.length}`;

  function completeCouncilDialogue(id: (typeof COUNCIL_SESSIONS)[number]["id"]) {
    if (completedAnswers.includes(id)) return;
    setDraft((current) => {
      const withAttempt = recordFirstAttempt(
        current,
        `tower:${id}` as RpgFirstAttemptId,
        true,
      );
      const answers = withAttempt.investorTowerChallengeAnswers.includes(id)
        ? withAttempt.investorTowerChallengeAnswers
        : [...withAttempt.investorTowerChallengeAnswers, id];
      return { ...withAttempt, investorTowerChallengeAnswers: answers };
    });
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 pb-12 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/[0.08] py-4">
          <BrandLogo />
          <ThemeToggle />
        </header>

        <section className="py-8 sm:py-12">
          <p className="text-xs font-semibold tracking-[0.2em] text-amber-300">
            REGIÃO FINAL · {challengeProgress} DESAFIOS
          </p>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Torre do Investidor
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
                Você chegou ao Conselho dos Investidores. Apresente sua
                trajetória a especialistas em carteira, riscos, crises,
                patrimônio e aprendizado; eles vão analisar os registros reais
                da sua jornada.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] px-5 py-4">
              <p className="text-3xl" aria-hidden="true">🧙</p>
              <p className="mt-2 text-sm font-semibold text-amber-200">
                Conselho dos Investidores
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
                “Vamos ouvir sua história e examinar as decisões que a trouxeram até aqui.”
              </p>
            </div>
          </div>
        </section>

        {!isSimulationComplete && (
          <section className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.05] p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-white">
              A jornada ainda está em andamento
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Conclua a simulação de 10 anos para liberar o relatório histórico
              e a avaliação final da Torre.
            </p>
            <Link
              href="/simulacao"
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-amber-300 px-5 text-sm font-semibold text-[#07111f]"
            >
              Continuar simulação
            </Link>
          </section>
        )}

        {isSimulationComplete && (
          <>
            <section aria-labelledby="tower-challenges">
              <section className="mb-6 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.04] p-5 sm:p-7">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-cyan-200">
                  OBJETIVO DE ALOCAÇÃO
                </p>
                <h2 className="mt-1 text-xl font-semibold text-white">
                  Meta educacional: alocar 80% do capital inicial
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                  Acompanhe quanto do capital chegou a ser investido. O maior
                  valor registrado preserva o progresso mesmo após vendas; esta
                  referência não exige novas compras nem bloqueia o quiz final.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Metric
                    label="Capital inicial"
                    value={formatCurrencyFromCents(capitalProgress.initialCapitalCents)}
                  />
                  <Metric
                    label="Investido agora"
                    value={`${formatCurrencyFromCents(capitalProgress.currentInvestedCents)} · ${capitalProgress.currentInvestedPercent.toFixed(1).replace(".", ",")}%`}
                  />
                  <Metric
                    label="Caixa disponível"
                    value={formatCurrencyFromCents(capitalProgress.currentCashCents)}
                  />
                  <Metric
                    label={capitalProgress.goalReached ? "Meta atingida" : "Falta para a meta"}
                    value={capitalProgress.goalReached
                      ? formatCurrencyFromCents(capitalProgress.targetCents)
                      : formatCurrencyFromCents(capitalProgress.remainingCents)}
                  />
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-cyan-300 transition-[width]"
                    style={{
                      width: `${Math.min(100, (capitalProgress.peakInvestedCents / Math.max(1, capitalProgress.targetCents)) * 100)}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Progresso da meta: {capitalProgress.peakInvestedPercent.toFixed(1).replace(".", ",")}% do capital inicial
                  {capitalProgress.goalReached
                    ? " — referência atingida."
                    : " — referência para reflexão, sem etapa obrigatória."}
                </p>
              </section>

              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-amber-300">
                    AUDIÊNCIA FINAL
                  </p>
                  <h2
                    id="tower-challenges"
                    className="mt-1 text-xl font-semibold text-white"
                  >
                    O Conselho dos Investidores
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                    Apresente sua trajetória aos especialistas. Cada conversa
                    revela fatos do seu histórico — não há novas compras nem
                    respostas financeiras inventadas.
                  </p>
                </div>
                <p className="text-sm font-semibold text-amber-200">
                  Progresso: {challengeProgress}
                </p>
              </div>

              {simulation && (
                <JourneyValueChart snapshots={simulation.history} />
              )}

              {report && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="text-sm font-semibold text-white">
                    Analise sua carteira no último período
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    Valores observados na simulação; a distribuição não prevê
                    resultados futuros.
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {report.categories
                      .filter((category) => category.finalCents > 0)
                      .map((category) => {
                        const share =
                          report.finalPatrimonyCents > 0
                            ? (category.finalCents /
                                report.finalPatrimonyCents) *
                              100
                            : 0;
                        return (
                          <div
                            key={category.id}
                            className="rounded-xl border border-white/10 bg-black/10 p-3"
                          >
                            <div className="flex justify-between gap-3 text-xs">
                              <span className="text-slate-300">
                                {category.name}
                              </span>
                              <strong className="text-white">
                                {formatPercentage(share)}
                              </strong>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-amber-300"
                                style={{
                                  width: `${Math.min(100, Math.max(0, share))}%`,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {councilSessions.map((session, index) => {
                  const isComplete = completedAnswers.includes(session.id);
                  return (
                    <CouncilCard
                      key={session.id}
                      index={index + 1}
                      session={session}
                      complete={isComplete}
                      onExplore={() => completeCouncilDialogue(session.id)}
                    />
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="font-semibold text-white">
                  Avaliação final da jornada
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  {completedAnswers.length !== COUNCIL_SESSIONS.length
                    ? `Conclua as cinco conversas do Conselho para liberar o quiz final. Restam ${COUNCIL_SESSIONS.length - completedAnswers.length}.`
                    : "Audiência concluída. Faça o quiz final de conhecimento para encerrar sua jornada."}
                </p>
                {completedAnswers.length === COUNCIL_SESSIONS.length && (
                  <Link
                    href={
                      draft.finalQuizScore === null
                        ? "/quiz/final"
                        : "/resultado"
                    }
                    className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
                  >
                    {draft.finalQuizScore === null
                      ? "Abrir quiz final"
                      : "Ver cerimônia final"}
                  </Link>
                )}
              </div>
            </section>

            {report && (
              <>
                <section className="mt-10">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-amber-300">
                    HISTÓRICO DA JORNADA
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    Seu caminho pelo Mundo Financeiro
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {JOURNEY_REGIONS.map((region) => {
                      const done = region.missionIds.every((id) =>
                        completedMissions.includes(id),
                      );
                      return (
                        <div
                          key={region.id}
                          className={`rounded-xl border p-4 ${
                            done
                              ? "border-emerald-300/20 bg-emerald-300/[0.05]"
                              : "border-white/10 bg-white/[0.02]"
                          }`}
                        >
                          <p className="text-xl" aria-hidden="true">
                            {region.icon}
                          </p>
                          <p className="mt-2 text-sm font-medium text-white">
                            {region.title}
                          </p>
                          <p
                            className={`mt-1 text-xs ${
                              done ? "text-emerald-200" : "text-slate-500"
                            }`}
                          >
                            {done ? "Concluída" : "Em andamento"}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Metric
                      label="Patrimônio inicial"
                      value={formatCurrencyFromCents(report.initialCapitalCents)}
                    />
                    <Metric
                      label="Patrimônio final"
                      value={formatCurrencyFromCents(report.finalPatrimonyCents)}
                    />
                    <Metric
                      label="Rentabilidade acumulada"
                      value={`${report.returnPercent >= 0 ? "+" : ""}${formatPercentage(report.returnPercent)}`}
                    />
                    <Metric
                      label="Progresso RPG"
                      value={`Nível ${level + 1} · ${draft.xp} XP`}
                    />
                  </div>
                  <p className="mt-3 text-sm text-slate-300">
                    Medalhas conquistadas:{" "}
                    <strong className="text-amber-200">
                      {draft.achievements.length}
                    </strong>
                  </p>
                </section>

                <section className="mt-8 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-amber-300">
                      RELATÓRIO EDUCACIONAL
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-white">
                      Aprendizados e riscos observados
                    </h2>
                    <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
                      <li>
                        Diversificação: a carteira teve até{" "}
                        <strong className="text-white">
                          {formatPercentage(report.maxIndividualConcentrationPercent)}
                        </strong>{" "}
                        de concentração em um ativo.
                      </li>
                      <li>
                        Risco: a maior queda observada foi de{" "}
                        <strong className="text-white">
                          {report.drawdown.percent.toFixed(1).replace(".", ",")}%
                        </strong>
                        ; volatilidade e perdas fazem parte da simulação.
                      </li>
                      <li>
                        Quiz:{" "}
                        <strong className="text-white">
                          {report.quiz.initialScore ?? "—"}%
                        </strong>{" "}
                        inicial e{" "}
                        <strong className="text-white">
                          {report.quiz.finalScore ?? "—"}%
                        </strong>{" "}
                        final; evolução de{" "}
                        <strong className="text-white">
                          {report.quiz.learningGainPoints === null
                            ? "não disponível"
                            : `${report.quiz.learningGainPoints > 0 ? "+" : ""}${report.quiz.learningGainPoints} p.p.`}
                        </strong>
                        .
                      </li>
                      <li>
                        Decisões registradas: {report.buyCount} compras,{" "}
                        {report.sellCount} vendas, {report.holdCount} manutenções
                        e {report.rebalanceCount} rebalanceamentos.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-amber-300">
                      CONSEQUÊNCIAS OBSERVADAS
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-white">
                      Eventos e decisões registradas
                    </h2>
                    <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                      {report.events.length > 0 ? (
                        report.events.map((item) => (
                          <article
                            key={`${item.periodIndex}-${item.event.id}`}
                            className="rounded-xl border border-white/10 bg-black/10 p-3"
                          >
                            <p className="text-xs font-semibold text-white">
                              {item.periodLabel} · {item.event.title}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-400">
                              Patrimônio no snapshot:{" "}
                              {formatCurrencyFromCents(item.beforeCents)} →{" "}
                              {formatCurrencyFromCents(item.afterCents)} (
                              {item.impactPercent >= 0 ? "+" : ""}
                              {item.impactPercent.toFixed(1).replace(".", ",")}%)
                            </p>
                          </article>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400">
                          Nenhum evento com consequência registrada no relatório.
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h2 className="text-lg font-semibold text-white">
                    Decisões tomadas
                  </h2>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {report.decisions.map((decision) => (
                      <article
                        key={decision.id}
                        className="rounded-xl border border-white/10 bg-black/10 p-4"
                      >
                        <p className="text-xs font-semibold text-amber-200">
                          {decision.periodLabel} · {decision.type}
                        </p>
                        <p className="mt-2 text-sm leading-5 text-slate-300">
                          {decision.justification || "Sem justificativa registrada."}
                        </p>
                      </article>
                    ))}
                    {report.decisions.length === 0 && (
                      <p className="text-sm text-slate-400">
                        Nenhuma decisão registrada.
                      </p>
                    )}
                  </div>
                </section>

                <InvestorCard draft={draft} report={report} />
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function CouncilCard({
  index,
  session,
  complete,
  onExplore,
}: {
  index: number;
  session: CouncilSession;
  complete: boolean;
  onExplore: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <article className="rounded-2xl border border-amber-300/15 bg-white/[0.03] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-amber-300">
            CONSELHEIRO {index} · {session.focus.toUpperCase()}
          </p>
          <h3 className="mt-1 font-semibold text-white">{session.member}</h3>
          <p className="mt-1 text-xs text-slate-400">{session.role}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            complete
              ? "bg-emerald-300/10 text-emerald-200"
              : "bg-white/5 text-slate-400"
          }`}
        >
          {complete ? "Conversa registrada" : "Aguardando"}
        </span>
      </div>
      <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/10 p-4">
        <p className="text-xs font-semibold text-amber-100">{session.member}</p>
        <p className="mt-1 text-sm leading-6 text-slate-300">
          {session.opening}
        </p>
      </div>
      <div className="mt-3 grid gap-2">
        {session.dialogues.map((dialogue, optionIndex) => (
          <button
            key={dialogue.label}
            type="button"
            onClick={() => {
              setSelected(optionIndex);
              onExplore();
            }}
            className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm transition ${
              selected === optionIndex
                ? "border-amber-300/35 bg-amber-300/[0.07] text-amber-100"
                : "border-white/10 bg-black/10 text-slate-200 hover:border-amber-300/30 hover:bg-amber-300/[0.05]"
            }`}
          >
            {dialogue.label}
          </button>
        ))}
      </div>
      <p
        aria-live="polite"
        className={`mt-3 rounded-xl border p-3 text-xs leading-5 ${
          selected !== null
            ? "border-emerald-300/20 bg-emerald-300/[0.04] text-emerald-100"
            : complete
              ? "border-emerald-300/15 text-emerald-200"
              : "border-white/[0.06] text-slate-400"
        }`}
      >
        {selected === null
          ? complete
            ? "Sua conversa já foi registrada. Você pode reabrir qualquer tópico."
            : "Escolha um tópico para ouvir a análise do Conselho."
          : session.dialogues[selected].response}
      </p>
    </article>
  );
}

function JourneyValueChart({
  snapshots,
}: {
  snapshots: readonly {
    periodLabel: string;
    portfolioValueCents: number;
  }[];
}) {
  if (snapshots.length === 0) return null;
  const values = snapshots.map((snapshot) => snapshot.portfolioValueCents);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map(
      (value, index) =>
        `${(index / Math.max(1, values.length - 1)) * 560},${150 - ((value - min) / range) * 120}`,
    )
    .join(" ");

  return (
    <figure className="mt-4 rounded-2xl border border-white/10 bg-[#0c1929]/70 p-4">
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-white">
          Trajetória patrimonial registrada
        </span>
        <span className="text-[10px] text-slate-400">
          {snapshots[0].periodLabel} · {snapshots[snapshots.length - 1].periodLabel}
        </span>
      </figcaption>
      <svg
        viewBox="0 0 560 170"
        role="img"
        aria-label={`Gráfico do patrimônio registrado, de ${formatCurrencyFromCents(values[0])} para ${formatCurrencyFromCents(values[values.length - 1])}`}
        className="mt-3 h-40 w-full"
        preserveAspectRatio="none"
      >
        <line
          x1="0"
          y1="150"
          x2="560"
          y2="150"
          stroke="rgba(148,163,184,0.2)"
          strokeWidth="1"
        />
        <polyline
          points={points}
          fill="none"
          stroke="#fcd34d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex justify-between text-[10px] text-slate-400">
        <span>{formatCurrencyFromCents(values[0])}</span>
        <span>{formatCurrencyFromCents(values[values.length - 1])}</span>
      </div>
    </figure>
  );
}
