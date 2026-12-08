"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import EconomicNewsArticle from "../components/EconomicNewsArticle";
import { PLAYER_AVATARS } from "../components/PlayerProfile";
import RpgHomeBroker from "../components/RpgHomeBroker";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { ECONOMIC_EVENTS } from "../data/simulationEvents";
import { useChallengeDraft } from "../lib/challenge-draft";
import { createPeriodEvent } from "../lib/eventEngine";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import {
  advanceSimulation,
  SIMULATION_PERIODS,
} from "../lib/simulationEngine";
import {
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";
import type { MarketEvent } from "../types/event";

const IDS = ["drawdown", "macro", "decision", "rebalance"] as const;
const CRISIS_IDS = ["recessao", "choque-juros", "correcao", "inflacao"] as const;

export default function CrisisTerritoryPage() {
  const { draft, setDraft } = useChallengeDraft();
  const completed = draft.crisisTerritoryChallengeAnswers;
  const first = IDS.findIndex((id) => !completed.includes(id));
  const [step, setStep] = useState(first >= 0 ? first : 3);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{
    before: number;
    after: number;
    variation: number;
    isSimulationFinished: boolean;
  } | null>(null);
  const simulation = draft.simulationState;
  const snapshot = simulation?.history.at(-1);
  const isSimulationFinished =
    !!simulation &&
    simulation.currentPeriodIndex >= SIMULATION_PERIODS.length - 1;
  const investments = useMemo(
    () =>
      INVESTMENTS.filter((item) =>
        snapshot?.assets.some((asset) => asset.investmentId === item.id),
      ),
    [snapshot],
  );
  const event = useMemo<MarketEvent | null>(() => {
    if (
      !simulation ||
      simulation.currentPeriodIndex >= SIMULATION_PERIODS.length - 1
    ) return null;
    if (
      simulation.pendingEvent &&
      simulation.pendingEvent.economicTone === "negative"
    ) return simulation.pendingEvent;
    const next = createPeriodEvent(
      simulation.seed,
      Math.min(simulation.currentPeriodIndex + 1, 6),
    );
    if (next?.economicTone === "negative") return next;
    const hash = [...simulation.seed].reduce(
      (total, char) => (total * 31 + char.charCodeAt(0)) >>> 0,
      0,
    );
    const template = ECONOMIC_EVENTS.find(
      (item) => item.id === CRISIS_IDS[hash % CRISIS_IDS.length],
    );
    return template
      ? { ...template, periodIndex: simulation.currentPeriodIndex + 1, periodLabel: "Rodada de crise" }
      : null;
  }, [simulation]);
  const isComplete = draft.crisisTerritoryQuestCompleted;
  const current = IDS[step];
  const correct = step === 0 ? 1 : step === 1 ? 0 : 2;
  const isCorrect = selected === correct;
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];

  function mark(id: (typeof IDS)[number], wasCorrect = true) {
    setDraft((value) => {
      const withAttempt = value.crisisTerritoryChallengeAnswers.includes(id)
        ? value
        : recordFirstAttempt(
            value,
            `crisis:${id}` as RpgFirstAttemptId,
            wasCorrect,
          );
      if (!wasCorrect) return withAttempt;
      const answers = withAttempt.crisisTerritoryChallengeAnswers.includes(id)
        ? withAttempt.crisisTerritoryChallengeAnswers
        : [...withAttempt.crisisTerritoryChallengeAnswers, id];
      return {
        ...withAttempt,
        crisisTerritoryChallengeAnswers: answers,
        crisisTerritoryQuestCompleted: answers.length === IDS.length,
      };
    });
  }

  function answer(index: number) {
    setSelected(index);
    mark(current, index === correct);
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <header className="border-b border-white/[0.08] bg-[#081321]/90"><div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6"><BrandLogo /><div className="flex items-center gap-2"><span className="hidden text-xs text-slate-400 sm:inline">{draft.xp} XP</span><ThemeToggle /><Link href="/turma" className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold">Mapa</Link></div></div></header>
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="rounded-3xl border border-rose-300/20 bg-gradient-to-br from-rose-300/[0.09] via-[#0c1929] to-slate-400/[0.08] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[0.2em] text-rose-300">REGIÃO 06 · TERRITÓRIO DAS CRISES</p><h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Uma estratégia sob pressão</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Uma crise atingiu o Mundo Financeiro. Comandante Resiliência pede decisões sem promessas antecipadas de ganho ou perda.</p></div><div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3"><span className="text-3xl">{PLAYER_AVATARS.find((item) => item.id === draft.avatarId)?.emoji ?? avatar.emoji}</span><p className="text-xs text-slate-300">{completed.length}/{IDS.length} desafios</p></div></div>
          <div className="mt-5 flex gap-2">{IDS.map((id, index) => <span key={id} className={`h-2 flex-1 rounded-full ${completed.includes(id) ? "bg-emerald-300" : index === step ? "bg-rose-300" : "bg-white/10"}`} />)}</div>
        </section>

        {event && step >= 2 && <div className="mt-6"><EconomicNewsArticle event={event} showEducationalNote /></div>}

        {isComplete ? (
          <section className="mt-6 rounded-3xl border border-emerald-300/25 bg-emerald-300/[0.06] p-8 text-center"><div className="text-7xl" aria-hidden="true">🛡️</div><h2 className="mt-4 text-2xl font-bold text-white">Resistência comprovada!</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Você ganhou a medalha Comandante Resiliente e desbloqueou a Torre do Investidor.</p><Link href="/turma" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-6 text-sm font-bold text-[#07111f]">Voltar ao mapa</Link></section>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.85fr]">
            <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5 sm:p-7">
              <div className="flex gap-4 rounded-2xl border border-rose-300/15 bg-rose-300/[0.04] p-4"><span className="text-4xl" aria-hidden="true">🧑‍✈️</span><div><p className="text-xs font-bold text-rose-200">Comandante Resiliência</p><p className="mt-1 text-sm leading-6 text-slate-200">{step === 0 ? "A queda é generalizada. Pânico não substitui análise." : step === 1 ? "Juros e inflação afetam ativos de formas diferentes." : step === 2 ? "Comprar, vender ou manter só fazem sentido com uma tese." : isSimulationFinished ? "A simulação chegou ao último período. Sua ordem ainda altera a carteira, mas não haverá outra rodada de mercado." : "Agora escolha entre agir ou manter a estratégia. O motor revelará a consequência."}</p></div></div>
              {step === 0 && <Quiz number={1} title="Queda generalizada" prompt="O mercado caiu antes da rodada. Qual postura inicial é mais adequada?" options={["Vender tudo, pois quedas sempre continuam.", "Revisar exposição, caixa, objetivos e fundamentos antes de agir.", "Investir todo o patrimônio, pois quedas sempre se recuperam."]} selected={selected} correct={1} onSelect={answer} feedback="Correto. Uma queda exige revisar o plano; nem vender nem comprar automaticamente garante melhor resultado." />}
              {step === 1 && <Quiz number={2} title="Juros e inflação" prompt="Qual relação ajuda a avaliar a crise?" options={["Juros maiores elevam o custo do capital; inflação reduz poder de compra, mas os impactos variam por ativo.", "Juros e inflação sempre afetam todos os ativos da mesma forma.", "Somente ações respondem a juros."]} selected={selected} correct={0} onSelect={answer} feedback="Exato. Renda fixa, empresas, FIIs e cripto podem reagir de modos distintos ao mesmo cenário." />}
              {step === 2 && <Quiz number={3} title="Comprar, vender ou manter" prompt="Qual decisão pode ser considerada válida?" options={["Apenas vender é prudente.", "Apenas comprar aproveita toda crise.", "Comprar, vender ou manter, desde que haja justificativa compatível com horizonte, risco e necessidade de liquidez."]} selected={selected} correct={2} onSelect={answer} feedback="Correto. A qualidade da decisão depende do plano e dos riscos, não de uma ação obrigatória." />}

              {step === 3 && (
                <div className="mt-6"><p className="text-[10px] font-bold tracking-[0.18em] text-rose-300">DESAFIO 4 DE 4</p><h2 className="mt-1 text-xl font-semibold text-white">Rebalancear ou manter</h2><p className="mt-2 text-sm text-slate-400">A decisão será executada pelo motor e a consequência aparecerá somente depois.</p>
                  {isSimulationFinished && <p className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-3 text-xs leading-5 text-amber-100">Horizonte concluído: a decisão usa cotações oficiais e atualiza caixa/posições, sem avançar período nem aplicar um novo choque de mercado.</p>}
                  {!result && simulation && <div className="mt-4"><RpgHomeBroker investments={investments} simulation={simulation} profile={draft.profile} event={event} allowedActions={["BUY", "SELL", "HOLD"]} triggerLabel="Abrir negociação da rodada" onExecuted={(decisionState, decisionAction) => {
                    if (!snapshot) return;
                    const advanced = isSimulationFinished
                      ? { state: decisionState, snapshot: decisionState.history.at(-1)! }
                      : advanceSimulation(
                          { ...decisionState, lastEvent: event, confirmedEvent: event },
                          INVESTMENTS,
                        );
                    const before = snapshot.portfolioValueCents;
                    const after = advanced.snapshot.portfolioValueCents;
                    setDraft((value) => ({
                      ...value,
                      crisisTerritoryDecision: decisionAction,
                      simulationState: {
                        ...advanced.state,
                        pendingEvent: null,
                        confirmedEvent: null,
                        lastEvent: event,
                      },
                    }));
                    setResult({
                      before,
                      after,
                      variation: ((after - before) / Math.max(1, before)) * 100,
                      isSimulationFinished,
                    });
                    mark("rebalance");
                  }} onRejected={() => {
                    if (!completed.includes("rebalance")) {
                      mark("rebalance", false);
                    }
                  }} /></div>}
                  {!simulation && <Link href="/mercado" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-rose-300 px-5 text-xs font-bold text-[#07111f]">Iniciar simulação antes da rodada</Link>}
                  {result && <div role="status" className="mt-4 rounded-xl border border-sky-300/20 bg-sky-300/[0.05] p-4"><p className="text-xs font-bold text-sky-200">{result.isSimulationFinished ? "DECISÃO REGISTRADA" : "CONSEQUÊNCIA REVELADA"}</p><div className="mt-3 grid grid-cols-2 gap-3"><Metric label="Antes" value={formatCurrencyFromCents(result.before)} /><Metric label="Depois" value={formatCurrencyFromCents(result.after)} /></div><p className={`mt-3 text-sm font-semibold ${result.variation >= 0 ? "text-emerald-200" : "text-rose-200"}`}>{result.variation >= 0 ? "+" : ""}{result.variation.toFixed(2)}%</p><p className="mt-2 text-xs leading-5 text-slate-300">{result.isSimulationFinished ? "Sem novo período, o patrimônio não recebe variação de mercado. A composição da carteira e o caixa refletem a operação registrada." : "O resultado pertence à rodada; perder não invalida uma decisão coerente. Compare a justificativa, a diversificação e o horizonte."}</p></div>}
                </div>
              )}
              {current !== "rebalance" && isCorrect && <button type="button" onClick={() => { setSelected(null); setStep((value) => value + 1); }} className="mt-5 min-h-11 rounded-xl bg-rose-300 px-5 text-sm font-bold text-[#07111f]">Próximo desafio</button>}
            </section>

            <aside className="space-y-4">
              <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5"><p className="text-[10px] font-bold tracking-[0.16em] text-rose-300">CARTEIRA NA CRISE</p><p className="mt-2 text-2xl font-bold text-white">{snapshot ? formatCurrencyFromCents(snapshot.portfolioValueCents) : "Sem simulação"}</p><div className="mt-4 space-y-2">{snapshot?.categories.map((category) => <div key={category.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] px-3 py-2"><span className="text-xs text-slate-400">{category.name}</span><span className="text-xs font-semibold text-slate-200">{formatCurrencyFromCents(category.valueCents)}</span></div>)}</div><p className="mt-3 text-[10px] leading-4 text-slate-500">Valores reais da simulação. Nenhum saldo adicional é criado.</p></section>
              <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5"><h2 className="text-sm font-semibold text-white">Princípio da rodada</h2><p className="mt-2 text-xs leading-5 text-slate-400">Liquidez e concentração importam. O evento é selecionado pela semente; a consequência aparece somente após confirmar.</p></section>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function Quiz({ number, title, prompt, options, selected, correct, onSelect, feedback }: { number: number; title: string; prompt: string; options: readonly string[]; selected: number | null; correct: number; onSelect: (index: number) => void; feedback: string }) {
  return <div className="mt-6"><p className="text-[10px] font-bold tracking-[0.18em] text-rose-300">DESAFIO {number} DE 4</p><h2 className="mt-1 text-xl font-semibold text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{prompt}</p><div className="mt-4 grid gap-3">{options.map((option, index) => <button key={option} type="button" onClick={() => onSelect(index)} className={`rounded-xl border px-4 py-3 text-left text-sm leading-6 ${selected === index ? index === correct ? "border-emerald-300/50 bg-emerald-300/[0.09] text-emerald-100" : "border-amber-300/35 bg-amber-300/[0.06] text-amber-100" : "border-white/10 bg-white/[0.02] text-slate-300"}`}>{option}</button>)}</div>{selected !== null && <p role="status" className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${selected === correct ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100" : "border-amber-300/25 bg-amber-300/[0.06] text-amber-100"}`}><strong>{selected === correct ? "Muito bem! " : "Tente novamente. "}</strong>{selected === correct ? feedback : "Reveja os riscos; não há penalidade por tentar."}</p>}</div>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-white/[0.08] p-3"><p className="text-[9px] text-slate-500">{label}</p><p className="mt-1 text-sm font-semibold text-white">{value}</p></div>;
}
