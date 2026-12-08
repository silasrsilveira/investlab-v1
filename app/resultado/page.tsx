"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import EconomicNewsArticle from "../components/EconomicNewsArticle";
import InvestorCard from "../components/InvestorCard";
import { PLAYER_AVATARS, PLAYER_LEVELS } from "../components/PlayerProfile";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { useChallengeDraft } from "../lib/challenge-draft";
import { createJourneyReport } from "../lib/journeyReport";
import { formatCurrencyFromCents, formatPercentage } from "../lib/portfolio-allocation";
import { getPortfolioInvestments } from "../lib/simulationEngine";

export default function ResultPage() {
  const { draft, resetDraft } = useChallengeDraft();
  const router = useRouter();
  const [newJourneyOpen, setNewJourneyOpen] = useState(false);
  const trackedInvestments = useMemo(
    () => {
      const trackedIds = new Set(
        draft.simulationState?.history.at(-1)?.assets.map(
          (asset) => asset.investmentId,
        ) ?? draft.selectedInvestmentIds,
      );
      return INVESTMENTS.filter((investment) => trackedIds.has(investment.id));
    },
    [draft.selectedInvestmentIds, draft.simulationState],
  );
  const investments = useMemo(
    () =>
      getPortfolioInvestments(
        draft.simulationState,
        trackedInvestments,
        draft.selectedInvestmentIds,
      ),
    [draft.selectedInvestmentIds, draft.simulationState, trackedInvestments],
  );
  const report = useMemo(() => {
    if (!draft.simulationState) return null;
    return createJourneyReport({
      state: draft.simulationState,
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
    draft.simulationState,
    investments,
  ]);

  if (!draft.simulationState || !report) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100">
        <div className="mx-auto max-w-xl">
          <header className="mb-8 flex justify-center">
            <BrandLogo />
          </header>
          <div className="rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center">
            <p className="text-xs font-semibold text-emerald-300">JORNADA</p>
            <h1 className="mt-3 text-2xl font-semibold text-white">
              Resultado não disponível
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Conclua os 10 anos da simulação para acessar este relatório.
            </p>
            <Link
              href="/simulacao"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
            >
              Voltar à simulação
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isCompleted = draft.simulationState.currentPeriodIndex >= 6;
  if (!isCompleted) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100">
        <div className="mx-auto max-w-xl">
          <header className="mb-8 flex justify-center">
            <BrandLogo />
          </header>
          <div className="rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center">
            <h1 className="text-2xl font-semibold text-white">
              Jornada em andamento
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              O relatório ficará disponível ao concluir o período de 10 anos.
            </p>
            <Link
              href="/simulacao"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
            >
              Continuar jornada
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isRpgJourneyActive =
    draft.rpgPortfolioInitialized ||
    draft.villageQuestCompleted ||
    draft.villageChallengeAnswers.length > 0 ||
    draft.fixedIncomeQuestCompleted ||
    draft.fixedIncomeChallengeAnswers.length > 0 ||
    draft.stockCityQuestCompleted ||
    draft.realEstateQuestCompleted ||
    draft.cryptoValleyQuestCompleted ||
    draft.crisisTerritoryQuestCompleted ||
    draft.investorTowerChallengeAnswers.length > 0;
  if (
    isRpgJourneyActive &&
    draft.investorTowerChallengeAnswers.length < 5
  ) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100">
        <div className="mx-auto max-w-xl">
          <header className="mb-8 flex justify-center">
            <BrandLogo />
          </header>
          <div className="rounded-3xl border border-amber-300/20 bg-[#0c1929] p-6 text-center">
            <h1 className="text-2xl font-semibold text-white">
              O Conselho ainda aguarda sua apresentação
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Conclua as conversas do Conselho dos Investidores antes de ver a
              cerimônia final.
            </p>
            <Link
              href="/torre-investidor"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-amber-300 px-5 text-sm font-semibold text-[#07111f]"
            >
              Voltar à Torre
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (draft.initialQuizScore === null || draft.finalQuizScore === null) {
    const quizHref =
      draft.initialQuizScore === null ? "/quiz/inicial" : "/quiz/final";
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl">
          <header className="mb-8 flex justify-center">
            <BrandLogo />
          </header>
          <section className="rounded-3xl border border-white/10 bg-[#0c1929] p-6 text-center sm:p-9">
            <h1 className="text-2xl font-semibold text-white">
              {draft.initialQuizScore === null
                ? "Complete o quiz inicial"
                : "Faça o quiz final para ver sua evolução"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Compare seu conhecimento antes e depois da jornada no relatório
              final.
            </p>
            <Link
              href={quizHref}
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
            >
              Continuar quiz
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const resultColor =
    report.resultCents >= 0 ? "text-emerald-300" : "text-rose-300";
  const history = draft.simulationState.history;
  const maxPatrimony = Math.max(
    1,
    ...history.map((snapshot) => snapshot.portfolioValueCents),
  );
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const levelIndex = PLAYER_LEVELS.reduce(
    (current, item, index) => (draft.xp >= item.minXp ? index : current),
    0,
  );
  const playerTitle = draft.achievements.includes("investlab-legend")
    ? "Lenda do InvestLab"
    : PLAYER_LEVELS[levelIndex].name;
  const platinumEarned = draft.achievements.includes("rpg-platinum");

  return (
    <main className="min-h-screen bg-[#07111f] px-4 pb-10 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="flex items-center justify-between border-b border-white/[0.08] py-4">
          <BrandLogo />
          <ThemeToggle />
        </header>

        <section className="pt-7 sm:pt-10">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-300">
            JORNADA CONCLUÍDA
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {report.participantName || "Participante"}, veja o resultado das suas decisões.
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            O relatório considera os snapshots, transações e decisões registrados durante os 10 anos.
          </p>

          <section className="mt-6 rounded-3xl border border-amber-300/25 bg-gradient-to-br from-amber-300/[0.09] via-[#0c1929] to-violet-300/[0.05] p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-4">
              <span
                className={`grid size-16 place-items-center rounded-2xl border border-amber-300/20 text-4xl ${avatar.tone}`}
                aria-hidden="true"
              >
                {avatar.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold tracking-[0.18em] text-amber-200">
                  CERIMÔNIA DE CONCLUSÃO
                </p>
                <h2 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">
                  {draft.codename.trim() || draft.name || "Investidor"}
                </h2>
                <p className="mt-1 text-sm font-semibold text-amber-100">
                  {playerTitle}
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Metric
                label="XP conquistado"
                value={draft.xp.toLocaleString("pt-BR")}
              />
              <Metric
                label="Medalhas"
                value={draft.achievements.length.toString()}
              />
              <Metric
                label="Platina"
                value={platinumEarned ? "Conquistada" : "Não conquistada"}
                valueClass={platinumEarned ? "text-cyan-200" : "text-slate-400"}
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              O Conselho reconhece sua trajetória. Os valores e o aprendizado
              abaixo vêm dos registros da jornada e dos quizzes concluídos.
            </p>
          </section>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Capital inicial" value={formatCurrencyFromCents(report.initialCapitalCents)} />
            <Metric label="Patrimônio final" value={formatCurrencyFromCents(report.finalPatrimonyCents)} accent />
            <Metric label="Resultado em reais" value={formatCurrencyFromCents(report.resultCents)} valueClass={resultColor} />
            <Metric
              label="Rentabilidade acumulada"
              value={`${report.returnPercent >= 0 ? "+" : ""}${formatPercentage(report.returnPercent)}`}
              valueClass={resultColor}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Metric label="Rendimentos recebidos" value={formatCurrencyFromCents(report.totalIncomeCents)} />
            <Metric label="Valor reinvestido" value={formatCurrencyFromCents(report.reinvestedCents)} />
            <Metric label="Caixa final" value={formatCurrencyFromCents(report.cashCents)} />
            <Metric label="Rendimentos disponíveis" value={formatCurrencyFromCents(report.availableIncomeCents)} />
            <Metric
              label="Maior queda da carteira"
              value={`${report.drawdown.percent.toFixed(1).replace(".", ",")}%`}
              valueClass="text-rose-300"
            />
          </div>

          <InvestorCard draft={draft} report={report} />

          <Section title="Evolução do aprendizado" eyebrow="QUIZ EDUCACIONAL">
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Metric
                label="Pontuação inicial"
                value={`${report.quiz.initialScore ?? 0}%`}
              />
              <Metric
                label="Pontuação final"
                value={`${report.quiz.finalScore ?? 0}%`}
                accent
              />
              <Metric
                label="Evolução"
                value={
                  report.quiz.learningGainPoints === null
                    ? "Não disponível"
                    : `${report.quiz.learningGainPoints > 0 ? "+" : ""}${report.quiz.learningGainPoints} pontos percentuais`
                }
                valueClass={
                  (report.quiz.learningGainPoints ?? 0) >= 0
                    ? "text-emerald-300"
                    : "text-rose-300"
                }
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              O quiz final repetiu as perguntas iniciais com as alternativas em
              outra ordem. A pontuação é uma referência educativa.
            </p>
          </Section>

          <Section title="Evolução do patrimônio" eyebrow="HISTÓRICO">
            <div className="mt-4 grid gap-2">
              {history.map((snapshot, index) => {
                const previous = history[index - 1];
                const changeCents =
                  previous ? snapshot.portfolioValueCents - previous.portfolioValueCents : 0;
                const changePercent =
                  previous && previous.portfolioValueCents > 0
                    ? (changeCents / previous.portfolioValueCents) * 100
                    : 0;
                const positive = changeCents >= 0;
                return (
                  <div
                    key={snapshot.periodLabel}
                    className="grid items-center gap-3 rounded-xl border border-white/[0.07] p-3 sm:grid-cols-[90px_1fr_150px]"
                  >
                    <span className="text-xs font-semibold text-slate-300">{snapshot.periodLabel}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${positive ? "bg-emerald-400" : "bg-rose-400"}`}
                        style={{
                          width: `${Math.max(2, (snapshot.portfolioValueCents / maxPatrimony) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-white">
                        {formatCurrencyFromCents(snapshot.portfolioValueCents)}
                      </p>
                      {index > 0 && (
                        <p className={`mt-1 text-[10px] ${positive ? "text-emerald-300" : "text-rose-300"}`}>
                          {changeCents >= 0 ? "+" : ""}
                          {formatCurrencyFromCents(changeCents)} · {changePercent >= 0 ? "+" : ""}
                          {formatPercentage(changePercent)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Maior queda durante a jornada" eyebrow="DRAWDOWN">
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <Metric label="Queda máxima" value={`${report.drawdown.percent.toFixed(1).replace(".", ",")}%`} valueClass="text-rose-300" />
              <Metric label="Patrimônio no pico" value={formatCurrencyFromCents(report.drawdown.peakCents)} />
              <Metric label="Patrimônio no fundo" value={formatCurrencyFromCents(report.drawdown.troughCents)} />
              <Metric
                label="Período"
                value={`${report.drawdown.peakPeriodLabel} → ${report.drawdown.troughPeriodLabel}`}
              />
            </div>
          </Section>

          <Section title="Resultado por macrocategoria" eyebrow="ALOCAÇÃO">
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {report.categories.map((category) => (
                <div key={category.name} className="rounded-xl border border-white/[0.08] bg-[#081321]/60 p-4">
                  <p className="text-xs font-semibold text-slate-200">{category.name}</p>
                  <p className="mt-3 text-lg font-semibold text-white">
                    {formatCurrencyFromCents(category.finalCents)}
                  </p>
                  <div className="mt-3 space-y-1 text-[10px] text-slate-500">
                    <p>Inicial: {formatCurrencyFromCents(category.initialCents)}</p>
                    <p>Aportes: {formatCurrencyFromCents(category.contributionsCents)}</p>
                    <p>Rendimentos: {formatCurrencyFromCents(category.incomeCents)}</p>
                    <p className={category.resultCents >= 0 ? "text-emerald-300" : "text-rose-300"}>
                      Resultado: {formatCurrencyFromCents(category.resultCents)}
                    </p>
                    <p className={category.returnPercent >= 0 ? "text-emerald-300" : "text-rose-300"}>
                      Rentabilidade: {category.returnPercent >= 0 ? "+" : ""}{formatPercentage(category.returnPercent)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Resultado por investimento" eyebrow="POSITIONS">
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08]">
              <div className="hidden grid-cols-[minmax(150px,1.5fr)_repeat(5,minmax(100px,1fr))] gap-3 border-b border-white/[0.08] px-4 py-3 text-[10px] text-slate-500 md:grid">
                <span>Investimento</span>
                <span>Inicial</span>
                <span>Aportes / vendas</span>
                <span>Rendimentos</span>
                <span>Final / resultado</span>
                <span>Rentabilidade</span>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {report.investments.filter((item) => item.initialCents > 0).map((item) => (
                  <div key={item.investmentId} className="grid gap-3 px-4 py-3 md:grid-cols-[minmax(150px,1.5fr)_repeat(5,minmax(100px,1fr))] md:items-center">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">{item.name}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{item.code} · {item.status}</p>
                    </div>
                    <p className="text-xs text-slate-300">{formatCurrencyFromCents(item.initialCents)}</p>
                    <p className="text-xs text-slate-300">
                      +{formatCurrencyFromCents(item.contributionsCents)}
                      <br />-{formatCurrencyFromCents(item.withdrawalsCents)}
                    </p>
                    <p className="text-xs text-slate-300">{formatCurrencyFromCents(item.incomeCents)}</p>
                    <p className="text-xs">
                      <span className="block text-white">{formatCurrencyFromCents(item.finalCents)}</span>
                      <span className={`mt-1 block ${item.resultCents >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                        {formatCurrencyFromCents(item.resultCents)}
                      </span>
                    </p>
                    <p className={`text-xs font-semibold ${item.returnPercent >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                      {item.returnPercent >= 0 ? "+" : ""}{formatPercentage(item.returnPercent)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          <Section title="Eventos da sua jornada" eyebrow="CENÁRIOS">
            {report.events.length > 0 ? (
              <div className="mt-4 space-y-3">
                {report.events.map((event) => (
                  <div key={`${event.periodIndex}-${event.event.id}`}>
                    <EconomicNewsArticle
                      event={event.event}
                      showEducationalNote
                    />
                    <p className="mt-2 text-[10px] text-slate-500">
                      Variação da carteira observada neste período:{" "}
                      <span className={event.impactPercent >= 0 ? "text-emerald-300" : "text-rose-300"}>
                        {event.impactPercent >= 0 ? "+" : ""}
                        {formatPercentage(event.impactPercent)}
                      </span>
                      {" · "}Patrimônio antes:{" "}
                      {formatCurrencyFromCents(event.beforeCents)} · depois:{" "}
                      {formatCurrencyFromCents(event.afterCents)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500">Nenhum evento registrado nesta jornada.</p>
            )}
          </Section>

          <Section title="Suas decisões" eyebrow="RESUMO">
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <DecisionCount label="Compras" value={report.buyCount} />
              <DecisionCount label="Vendas" value={report.sellCount} />
              <DecisionCount label="Manutenções" value={report.holdCount} />
              <DecisionCount label="Rebalanceamentos" value={report.rebalanceCount} />
              <DecisionCount label="Reinvestimentos" value={report.reinvestCount} />
            </div>
          </Section>

          <Section title="Seus rendimentos" eyebrow="PROVENTOS">
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Total recebido" value={formatCurrencyFromCents(report.totalIncomeCents)} />
              <Metric label="Total reinvestido" value={formatCurrencyFromCents(report.reinvestedCents)} />
              <Metric
                label="Total enviado ao caixa"
                value={formatCurrencyFromCents(report.reinvestments.reduce((total, item) => total + item.sentToCashCents, 0))}
              />
              <Metric label="Ainda disponível" value={formatCurrencyFromCents(report.availableIncomeCents)} />
            </div>
          </Section>

          {report.stateHistory.length > 0 && (
            <Section title="Eventos relevantes" eyebrow="ESTADOS DA CARTEIRA">
              <div className="mt-4 space-y-2">
                {report.stateHistory.map((state, index) => (
                  <div key={`${state.investmentId}-${state.periodLabel}-${index}`} className="flex flex-wrap justify-between gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3">
                    <p className="text-xs font-semibold text-slate-200">{state.code} · {state.name}</p>
                    <p className="text-xs text-amber-200">{state.status} · {state.periodLabel}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title="Aprendizados da jornada" eyebrow="FATOS OBSERVADOS">
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Fact value={`Maior exposição observada em Renda Variável: ${formatPercentage(report.maxVariableExposurePercent)}.`} />
              <Fact value={`Menor caixa observado: ${formatCurrencyFromCents(report.lowestCashCents)}.`} />
              <Fact value={`Maior caixa observado: ${formatCurrencyFromCents(report.highestCashCents)}.`} />
              <Fact value={`${report.operationsDuringNegativePeriods} operações durante períodos negativos e ${report.operationsDuringPositivePeriods} durante períodos positivos.`} />
              <Fact value={`${report.reinvestCount} reinvestimentos registrados.`} />
              <Fact value={`Maior concentração individual observada: ${formatPercentage(report.maxIndividualConcentrationPercent)}.`} />
            </div>
          </Section>

          <Section title="Reveja sua jornada" eyebrow="REPLAY">
            <Replay report={report.replay} />
          </Section>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Link href="/simulacao" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-300">
              Voltar à simulação
            </Link>
            <button
              type="button"
              onClick={() => setNewJourneyOpen(true)}
              className="min-h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-[#07111f]"
            >
              Nova jornada
            </button>
          </div>
        </section>
      </div>

      {newJourneyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020812]/85 p-5 backdrop-blur-sm">
          <section role="dialog" aria-modal="true" className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0a1726] p-6">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-amber-200">NOVA JORNADA</p>
            <h2 className="mt-2 text-lg font-semibold text-white">Uma nova jornada reiniciará participante, carteira e histórico da simulação.</h2>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setNewJourneyOpen(false)} className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300">
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDraft();
                  router.push("/");
                }}
                className="min-h-10 rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07111f]"
              >
                Reiniciar jornada
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function Metric({
  label,
  value,
  accent = false,
  valueClass,
}: {
  label: string;
  value: string;
  accent?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c1929]/80 p-4">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className={`mt-2 text-base font-semibold ${valueClass ?? (accent ? "text-emerald-300" : "text-white")}`}>
        {value}
      </p>
    </div>
  );
}

function Section({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-7">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">{eyebrow}</p>
      <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

function DecisionCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c1929]/80 p-4 text-center">
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="mt-1 text-[10px] text-slate-500">{label}</p>
    </div>
  );
}

function Fact({ value }: { value: string }) {
  return (
    <div className="rounded-xl border border-sky-300/15 bg-sky-300/[0.04] p-3 text-xs leading-5 text-slate-300">
      {value}
    </div>
  );
}

function ReplayCard({
  title,
  accent = false,
  children,
}: {
  title: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border p-3 text-xs leading-5 text-slate-300 ${
        accent
          ? "border-emerald-300/20 bg-emerald-300/[0.04]"
          : "border-white/[0.07] bg-[#081321]/50"
      }`}
    >
      <p className={`text-[10px] font-semibold ${accent ? "text-emerald-200" : "text-slate-400"}`}>
        {title}
      </p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Replay({ report }: { report: ReturnType<typeof createJourneyReport>["replay"] }) {
  const [openStep, setOpenStep] = useState<number | null>(null);
  return (
    <div className="mt-4 space-y-4">
      {report.map((step, index) => (
        <article key={step.snapshot.periodIndex} className="relative pl-5">
          {index < report.length - 1 && (
            <span className="absolute bottom-[-16px] left-[7px] top-5 w-px bg-emerald-300/20" />
          )}
          <span className="absolute left-0 top-1 size-[15px] rounded-full border-2 border-emerald-300 bg-[#07111f]" />
          <div className="rounded-xl border border-white/[0.08] bg-[#0c1929]/70 p-4">
            <button
              type="button"
              onClick={() =>
                setOpenStep(
                  openStep === step.snapshot.periodIndex
                    ? null
                    : step.snapshot.periodIndex,
                )
              }
              className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
            >
              <span>
                <span className="block text-xs font-semibold text-emerald-200">
                  {step.snapshot.periodLabel}
                </span>
                {step.event && (
                  <span className="mt-1 block text-[10px] text-slate-400">
                    {step.event.title}
                  </span>
                )}
              </span>
              <span className="text-xs font-semibold text-white">
                Patrimônio: {formatCurrencyFromCents(step.snapshot.portfolioValueCents)}
                <span className="ml-3 text-slate-500">
                  {openStep === step.snapshot.periodIndex ? "−" : "+"}
                </span>
              </span>
            </button>
            {step.snapshot.periodIndex === 0 && step.initialDistribution.length > 0 && (
              <p className="mt-3 text-[10px] leading-5 text-slate-500">
                Carteira inicial:{" "}
                {step.initialDistribution
                  .map((item) => `${item.name} · ${formatCurrencyFromCents(item.cents)}`)
                  .join(" · ")}
              </p>
            )}
            {openStep === step.snapshot.periodIndex && (
              <div className="mt-4 grid gap-3">
                <ReplayCard title="Contexto do momento">
                  <p>{step.educationalReference.contextSummary}</p>
                  {step.snapshot.availableIncomeCents > 0 && (
                    <p className="mt-2">
                      Rendimentos disponíveis: {formatCurrencyFromCents(step.snapshot.availableIncomeCents)}.
                    </p>
                  )}
                </ReplayCard>

                <ReplayCard title="O que você fez">
                  {step.decision ? (
                    <div>
                      <p>
                        {step.decision.type === "HOLD"
                          ? "Você decidiu não alterar sua carteira."
                          : `${step.decision.type} · ${step.decision.trades.length} operação${step.decision.trades.length === 1 ? "" : "ões"}.`}
                      </p>
                      {step.decision.trades.map((trade, tradeIndex) => (
                        <p key={`${trade.investmentId}-${trade.type}-${tradeIndex}`} className="mt-1">
                          {trade.type === "BUY" ? "Compra" : "Venda"} · {trade.code} ·{" "}
                          {trade.quantity > 0 ? `${trade.quantity} unidades · ` : ""}
                          {formatCurrencyFromCents(trade.priceCents)} por unidade ·{" "}
                          {formatCurrencyFromCents(trade.valueCents)}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p>Nenhuma decisão foi registrada neste período.</p>
                  )}
                  {step.reinvestment && (
                    <p className="mt-2">
                      Rendimentos disponíveis: {formatCurrencyFromCents(step.reinvestment.availableCents)}.{" "}
                      Reinvestimento: {formatCurrencyFromCents(step.reinvestment.reinvestedCents)}.{" "}
                      Mantido em caixa: {formatCurrencyFromCents(step.reinvestment.sentToCashCents)}.
                    </p>
                  )}
                </ReplayCard>

                <ReplayCard title="Sua justificativa">
                  <p>
                    {step.decision?.justification.trim()
                      ? step.decision.justification
                      : "Nenhuma justificativa foi registrada."}
                  </p>
                </ReplayCard>

                <ReplayCard title="Referência educacional" accent>
                  <p>{step.educationalReference.referenceText}</p>
                  <p className="mt-2 text-[10px] text-slate-500">
                    {step.educationalReference.cautionText}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {step.educationalReference.dimensions.map((dimension) => (
                      <div key={dimension.label} className="rounded-lg border border-white/[0.07] p-2">
                        <p className="text-[10px] font-semibold text-slate-300">
                          {dimension.label} · {dimension.level}
                        </p>
                        <p className="mt-1 text-[10px] leading-4 text-slate-500">
                          {dimension.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </ReplayCard>

                {step.nextSnapshot && (
                  <ReplayCard title="O que aconteceu depois">
                    <p>
                      Patrimônio: {formatCurrencyFromCents(step.snapshot.portfolioValueCents)} →{" "}
                      {formatCurrencyFromCents(step.nextSnapshot.portfolioValueCents)}.
                    </p>
                  </ReplayCard>
                )}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
