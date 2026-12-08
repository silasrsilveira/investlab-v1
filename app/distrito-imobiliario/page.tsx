"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { PLAYER_AVATARS } from "../components/PlayerProfile";
import RpgHomeBroker from "../components/RpgHomeBroker";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { useChallengeDraft } from "../lib/challenge-draft";
import { createPeriodEvent } from "../lib/eventEngine";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import {
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";

const FII_CODES = ["FII-ALTO11", "FII-BRISA11", "FII-CEDRO11"] as const;
const IDS = ["fii", "indicators", "vacancy", "purchase"] as const;

export default function RealEstateDistrictPage() {
  const { draft, setDraft } = useChallengeDraft();
  const completed = draft.realEstateChallengeAnswers;
  const firstIncomplete = IDS.findIndex((id) => !completed.includes(id));
  const [step, setStep] = useState(firstIncomplete >= 0 ? firstIncomplete : 3);
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedCode, setSelectedCode] = useState(
    draft.realEstateSelectedInvestmentId || FII_CODES[0],
  );
  const [error, setError] = useState("");
  const [purchaseDone, setPurchaseDone] = useState(false);
  const funds = useMemo(
    () =>
      FII_CODES.map((code) =>
        INVESTMENTS.find((investment) => investment.code === code),
      ).filter((item) => item !== undefined),
    [],
  );
  const fund = funds.find((item) => item.code === selectedCode) ?? funds[0];
  const simulation = draft.simulationState;
  const snapshot = simulation?.history.at(-1);
  const priceCents =
    snapshot?.assets.find((item) => item.investmentId === fund?.id)?.simulatedPriceCents ??
    Math.round((fund?.price ?? 0) * 100);
  const availableCents = snapshot
    ? snapshot.cashCents + (snapshot.availableIncomeCents ?? 0)
    : 0;
  const isComplete = draft.realEstateQuestCompleted;
  const current = IDS[step];
  const correct = step === 0 ? 0 : step === 1 ? 1 : 2;
  const isCorrect = selected === correct;
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];

  function markComplete(id: (typeof IDS)[number], wasCorrect = true) {
    setDraft((value) => {
      const withAttempt = value.realEstateChallengeAnswers.includes(id)
        ? value
        : recordFirstAttempt(
            value,
            `district:${id}` as RpgFirstAttemptId,
            wasCorrect,
          );
      if (!wasCorrect) return withAttempt;
      const answers = withAttempt.realEstateChallengeAnswers.includes(id)
        ? withAttempt.realEstateChallengeAnswers
        : [...withAttempt.realEstateChallengeAnswers, id];
      return {
        ...withAttempt,
        realEstateChallengeAnswers: answers,
        realEstateQuestCompleted: answers.length === IDS.length,
      };
    });
  }

  function answer(index: number) {
    setSelected(index);
    markComplete(current, index === correct);
  }

  function recordPurchase(nextState: NonNullable<typeof simulation>) {
    const purchasedId = nextState.investorDecisions.at(-1)?.trades[0]?.investmentId;
    setDraft((value) => ({
      ...recordFirstAttempt(value, "district:purchase", true),
      realEstateSelectedInvestmentId:
        INVESTMENTS.find((item) => item.id === purchasedId)?.code ??
        fund?.code ??
        FII_CODES[0],
      simulationState: nextState,
    }));
    setError("");
    setPurchaseDone(true);
    markComplete("purchase");
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <header className="border-b border-white/[0.08] bg-[#081321]/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:inline">{draft.xp} XP</span>
            <ThemeToggle />
            <Link href="/turma" className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold">Mapa</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="rounded-3xl border border-amber-300/20 bg-gradient-to-br from-amber-300/[0.09] via-[#0c1929] to-emerald-300/[0.04] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-amber-300">REGIÃO 04 · DISTRITO IMOBILIÁRIO</p>
              <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Construa renda com imóveis compartilhados</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Arquiteta Patrícia apresenta imóveis, cotas e riscos que moldam a renda passiva dos FIIs.</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
              <span className="text-3xl">{avatar.emoji}</span>
              <p className="text-xs text-slate-300">{completed.length}/{IDS.length} desafios</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2" aria-label="Progresso do Distrito">
            {IDS.map((id, index) => <span key={id} className={`h-2 flex-1 rounded-full ${completed.includes(id) ? "bg-emerald-300" : index === step ? "bg-amber-300" : "bg-white/10"}`} />)}
          </div>
        </section>

        {isComplete ? (
          <section className="mt-6 rounded-3xl border border-emerald-300/25 bg-emerald-300/[0.06] p-8 text-center">
            <div className="text-7xl" aria-hidden="true">🏘️</div>
            <h2 className="mt-4 text-2xl font-bold text-white">Distrito Imobiliário concluído!</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Sua tese considerou renda, preço, ocupação e riscos. O Vale Cripto foi desbloqueado.</p>
            <Link href="/turma" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-6 text-sm font-bold text-[#07111f]">Voltar ao mapa</Link>
          </section>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
            <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5 sm:p-7">
              <div className="flex gap-4 rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-4">
                <span className="text-4xl" aria-hidden="true">👷‍♀️</span>
                <div><p className="text-xs font-bold text-amber-200">Arquiteta Patrícia</p><p className="mt-1 text-sm leading-6 text-slate-200">{step === 0 ? "Um FII permite participar de uma carteira imobiliária sem comprar o prédio sozinho." : step === 1 ? "Rendimento e preço contam histórias diferentes. Compare-os com os ativos do fundo." : step === 2 ? "Imóveis vazios reduzem receitas. Agora procure sinais de qualidade dos contratos." : "Escolha uma cota e justifique renda, vacância, preço e riscos."}</p></div>
              </div>

              {step === 0 && <Quiz number={1} title="Como funcionam os FIIs?" prompt="Qual opção descreve melhor uma cota de FII?" options={["Uma fração negociada de um fundo que investe em imóveis ou ativos imobiliários.", "Um contrato de aluguel garantido pela bolsa.", "Uma dívida pública sem oscilação."]} correct={0} selected={selected} onSelect={answer} feedback="Correto. Ao comprar cotas, você participa dos imóveis e resultados do fundo; preço e rendimentos podem variar." />}
              {step === 1 && <Quiz number={2} title="Dividend yield e P/VP" prompt="Como interpretar DY e P/VP juntos?" options={["DY elevado sempre torna o fundo superior.", "P/VP compara preço com patrimônio; DY relaciona distribuição recente ao preço, sem garantir renda futura.", "P/VP e DY medem somente a vacância."]} correct={1} selected={selected} onSelect={answer} feedback="Exato. DY e P/VP são pontos de partida. Qualidade dos imóveis, contratos, dívida e consistência dos rendimentos completam a análise." />}
              {step === 2 && <Quiz number={3} title="Vacância e riscos" prompt="Qual fundo merece atenção adicional?" options={["Um fundo diversificado com contratos longos.", "Um fundo sem imóveis e sem inquilinos.", "Um fundo concentrado em um inquilino, com vacância alta e dívida elevada."]} correct={2} selected={selected} onSelect={answer} feedback="Correto. Concentração, imóveis vazios e endividamento podem pressionar renda e preço. Esses riscos não são anulados por um DY alto." />}

              {step === 3 && (
                <div className="mt-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-amber-300">DESAFIO 4 DE 4</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Compare e compre 1 cota</h2>
                  <label className="mt-4 block"><span className="text-xs text-slate-300">FII escolhido</span><select value={selectedCode} onChange={(event) => setSelectedCode(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white">{funds.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.name}</option>)}</select></label>
                  <p className="mt-3 text-xs text-slate-400">Saldo: {formatCurrencyFromCents(availableCents)} · Preço oficial: {formatCurrencyFromCents(priceCents)}</p>
                  <textarea rows={4} maxLength={280} minLength={20} value={draft.realEstatePurchaseJustification} onChange={(event) => setDraft((value) => ({ ...value, realEstatePurchaseJustification: event.target.value }))} placeholder="Justifique com DY, P/VP, vacância e riscos..." className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-amber-300/40" />
                  <div className="mt-4 flex flex-wrap gap-3">
                    {simulation ? (
                      <RpgHomeBroker
                        investments={funds}
                        simulation={simulation}
                        initialInvestmentId={fund?.id}
                        profile={draft.profile}
                        justification={draft.realEstatePurchaseJustification}
                        requiresJustification
                        event={simulation.pendingEvent ?? simulation.confirmedEvent ?? createPeriodEvent(
                          simulation.seed,
                          Math.min(simulation.currentPeriodIndex + 1, 6),
                        )}
                        onExecuted={recordPurchase}
                        onRejected={(message) => {
                          setError(message);
                          if (!completed.includes("purchase")) {
                            setDraft((value) =>
                              recordFirstAttempt(
                                value,
                                "district:purchase",
                                false,
                              ),
                            );
                          }
                        }}
                      />
                    ) : (
                      <Link href="/mercado" className="inline-flex min-h-11 items-center rounded-xl bg-amber-300 px-5 text-sm font-bold text-[#07111f]">Iniciar simulação</Link>
                    )}
                  </div>
                  {error && <p role="alert" className="mt-4 rounded-xl border border-amber-300/25 bg-amber-300/[0.06] p-4 text-sm text-amber-100">{error}</p>}
                  {purchaseDone && <p role="status" className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-300/[0.07] p-4 text-sm text-emerald-100">Compra executada pelo preço oficial, respeitando saldo e posições. A justificativa foi registrada.</p>}
                </div>
              )}

              {current !== "purchase" && isCorrect && <button type="button" onClick={() => { setSelected(null); setStep((value) => value + 1); }} className="mt-5 min-h-11 rounded-xl bg-amber-300 px-5 text-sm font-bold text-[#07111f]">Próximo desafio</button>}
            </section>

            <aside className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-white">FIIs fictícios</h2>
                <p className="text-[10px] text-slate-500">Clique para comparar</p>
              </div>
              <div className="mt-4 space-y-3">
                {funds.map((item) => (
                  <button key={item.id} type="button" onClick={() => setSelectedCode(item.code)} className={`w-full rounded-xl border p-4 text-left ${selectedCode === item.code ? "border-amber-300/35 bg-amber-300/[0.06]" : "border-white/[0.08] bg-white/[0.02]"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold text-white">{item.code} · {item.name}</p><p className="text-sm font-semibold text-amber-100">{formatCurrencyFromCents(Math.round(item.price * 100))}</p></div>
                    <p className="mt-2 text-[10px] text-slate-400">{item.summary.map((metric) => `${metric.label} ${metric.value}`).join(" · ")}</p>
                    {selectedCode === item.code && <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-3">{item.details[0].fields.slice(4, 11).map((field) => <div key={field.label}><dt className="text-[9px] text-slate-500">{field.label}</dt><dd className="text-[10px] text-slate-200">{field.value}</dd></div>)}</dl>}
                    {selectedCode === item.code && <p className="mt-3 text-[10px] leading-4 text-emerald-200">Rendimentos: {item.details[1].fields.at(-1)?.label} · {item.details[1].fields.at(-1)?.value}</p>}
                  </button>
                ))}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function Quiz({ number, title, prompt, options, correct, selected, onSelect, feedback }: { number: number; title: string; prompt: string; options: readonly string[]; correct: number; selected: number | null; onSelect: (index: number) => void; feedback: string }) {
  return <div className="mt-6"><p className="text-[10px] font-bold tracking-[0.18em] text-amber-300">DESAFIO {number} DE 4</p><h2 className="mt-1 text-xl font-semibold text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{prompt}</p><div className="mt-4 grid gap-3">{options.map((option, index) => <button key={option} type="button" onClick={() => onSelect(index)} className={`rounded-xl border px-4 py-3 text-left text-sm leading-6 ${selected === index ? index === correct ? "border-emerald-300/50 bg-emerald-300/[0.09] text-emerald-100" : "border-amber-300/35 bg-amber-300/[0.06] text-amber-100" : "border-white/10 bg-white/[0.02] text-slate-300"}`}>{option}</button>)}</div>{selected !== null && <p role="status" className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${selected === correct ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100" : "border-amber-300/25 bg-amber-300/[0.06] text-amber-100"}`}><strong>{selected === correct ? "Muito bem! " : "Tente novamente. "}</strong>{selected === correct ? feedback : "Revise os riscos e indicadores apresentados. Não há penalidade."}</p>}</div>;
}
