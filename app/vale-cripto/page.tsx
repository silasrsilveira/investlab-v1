"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { PLAYER_AVATARS } from "../components/PlayerProfile";
import RpgHomeBroker from "../components/RpgHomeBroker";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { getDemonstrativeQuoteCents } from "../lib/animatedMarket";
import { shouldReplayCryptoShock } from "../lib/cryptoValleyProgress";
import { useChallengeDraft } from "../lib/challenge-draft";
import { createPeriodEvent } from "../lib/eventEngine";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import {
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";

const CODES = ["CRIP-AURI", "CRIP-CIRA", "CRIP-HERA"] as const;
const IDS = ["blockchain", "volatility", "risks", "purchase"] as const;

export default function CryptoValleyPage() {
  const { draft, setDraft } = useChallengeDraft();
  const completed = draft.cryptoValleyChallengeAnswers;
  const first = IDS.findIndex((id) => !completed.includes(id));
  const [step, setStep] = useState(first >= 0 ? first : 3);
  const [selected, setSelected] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [shock, setShock] = useState(false);
  const [shockChoice, setShockChoice] = useState<number | null>(null);
  const [selectedCode, setSelectedCode] = useState(
    draft.cryptoValleySelectedInvestmentId || CODES[0],
  );
  const [bought, setBought] = useState(false);
  const coins = useMemo(
    () => CODES.map((code) => INVESTMENTS.find((item) => item.code === code)).filter((item) => item !== undefined),
    [],
  );
  const coin = coins.find((item) => item.code === selectedCode) ?? coins[0];
  const simulation = draft.simulationState;
  const snapshot = simulation?.history.at(-1);
  const officialPrice =
    snapshot?.assets.find((item) => item.investmentId === coin?.id)?.simulatedPriceCents ??
    Math.round((coin?.price ?? 0) * 100);
  const showShock =
    shock ||
    shouldReplayCryptoShock(
      completed.includes("volatility"),
      draft.cryptoValleyShockHandled,
    );
  const visualBase = getDemonstrativeQuoteCents(
    officialPrice,
    simulation?.seed ?? "vale-cripto",
    coin?.id ?? "",
    tick,
  );
  const visualPrice = showShock ? Math.round(visualBase * 0.72) : visualBase;
  const chart = Array.from({ length: 12 }, (_, index) => {
    const price = getDemonstrativeQuoteCents(
      officialPrice,
      simulation?.seed ?? "vale-cripto",
      coin?.id ?? "",
      Math.max(0, tick - 11 + index),
    );
    return showShock && index >= 9 ? Math.round(price * (0.9 - (index - 9) * 0.09)) : price;
  });
  const available = snapshot
    ? snapshot.cashCents + (snapshot.availableIncomeCents ?? 0)
    : 0;
  const isComplete = draft.cryptoValleyQuestCompleted;
  const current = IDS[step];
  const correct = step === 0 ? 1 : step === 1 ? 0 : 2;
  const isCorrect = selected === correct;
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];

  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 1), 1700);
    return () => window.clearInterval(id);
  }, []);

  function mark(id: (typeof IDS)[number], wasCorrect = true) {
    setDraft((value) => {
      const withAttempt = value.cryptoValleyChallengeAnswers.includes(id)
        ? value
        : recordFirstAttempt(
            value,
            `crypto:${id}` as RpgFirstAttemptId,
            wasCorrect,
          );
      if (!wasCorrect) return withAttempt;
      const answers = withAttempt.cryptoValleyChallengeAnswers.includes(id)
        ? withAttempt.cryptoValleyChallengeAnswers
        : [...withAttempt.cryptoValleyChallengeAnswers, id];
      return {
        ...withAttempt,
        cryptoValleyChallengeAnswers: answers,
        cryptoValleyQuestCompleted:
          answers.length === IDS.length && withAttempt.cryptoValleyShockHandled,
      };
    });
  }

  function answer(index: number) {
    setSelected(index);
    mark(current, index === correct);
    if (index === correct) {
      if (step === 1) setShock(true);
    }
  }

  function handleShock(index: number) {
    setShockChoice(index);
    const wasCorrect = index === 1;
    setDraft((value) => {
      const withAttempt = recordFirstAttempt(value, "crypto:shock", wasCorrect);
      if (!wasCorrect) return withAttempt;
      return {
        ...withAttempt,
        cryptoValleyShockHandled: true,
        cryptoValleyQuestCompleted:
          withAttempt.cryptoValleyChallengeAnswers.length === IDS.length,
      };
    });
  }

  function recordPurchase(nextState: NonNullable<typeof simulation>) {
    if (!coin) return;
    const purchasedId = nextState.investorDecisions.at(-1)?.trades[0]?.investmentId;
    setDraft((value) => {
      const withAttempt = recordFirstAttempt(value, "crypto:purchase", true);
      const answers = withAttempt.cryptoValleyChallengeAnswers.includes("purchase")
        ? withAttempt.cryptoValleyChallengeAnswers
        : [...withAttempt.cryptoValleyChallengeAnswers, "purchase"];
      return {
        ...withAttempt,
        cryptoValleySelectedInvestmentId:
          INVESTMENTS.find((item) => item.id === purchasedId)?.code ?? coin.code,
        simulationState: nextState,
        cryptoValleyChallengeAnswers: answers,
        cryptoValleyQuestCompleted:
          answers.length === IDS.length && withAttempt.cryptoValleyShockHandled,
      };
    });
    setBought(true);
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <header className="border-b border-white/[0.08] bg-[#081321]/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-2"><span className="hidden text-xs text-slate-400 sm:inline">{draft.xp} XP</span><ThemeToggle /><Link href="/turma" className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold">Mapa</Link></div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/[0.09] via-[#0c1929] to-violet-300/[0.08] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-[10px] font-bold tracking-[0.2em] text-cyan-300">REGIÃO 05 · VALE CRIPTO</p><h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Tecnologia em movimento rápido</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Preços mudam rapidamente no vale. O Guardião Cripto ensina a separar tecnologia, especulação e golpes.</p></div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3"><span className="text-3xl">{avatar.emoji}</span><p className="text-xs text-slate-300">{completed.length}/{IDS.length} desafios</p></div>
          </div>
          <div className="mt-5 flex gap-2">{IDS.map((id, index) => <span key={id} className={`h-2 flex-1 rounded-full ${completed.includes(id) ? "bg-emerald-300" : index === step ? "bg-cyan-300" : "bg-white/10"}`} />)}</div>
        </section>

        {isComplete ? (
          <section className="mt-6 rounded-3xl border border-emerald-300/25 bg-emerald-300/[0.06] p-8 text-center">
            <div className="text-7xl" aria-hidden="true">💠</div><h2 className="mt-4 text-2xl font-bold text-white">Vale Cripto conquistado!</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Você ganhou a medalha Explorador Cripto e desbloqueou o Território das Crises.</p>
            <Link href="/turma" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-6 text-sm font-bold text-[#07111f]">Voltar ao mapa</Link>
          </section>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
            <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5 sm:p-7">
              <div className="flex gap-4 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4"><span className="text-4xl" aria-hidden="true">🤖</span><div><p className="text-xs font-bold text-cyan-200">Guardião Cripto</p><p className="mt-1 text-sm leading-6 text-slate-200">{step === 0 ? "A tecnologia registra transações, mas não remove o risco nem garante valor." : step === 1 ? "No vale, uma mudança visual pode ser intensa. Observe antes de agir." : step === 2 ? "Promessas fáceis são armadilhas. Segurança vem antes de qualquer oportunidade." : "Analise o ativo e defina por que uma posição pequena faz sentido — ou não."}</p></div></div>

              {step === 0 && <Quiz number={1} title="Cripto e blockchain" prompt="O que é uma blockchain?" options={["Uma conta bancária que sempre lucra.", "Um registro distribuído de transações, organizado em blocos conectados.", "Um tipo de ação garantida pelo governo."]} selected={selected} correct={1} onSelect={answer} feedback="Correto. Blockchain organiza registros distribuídos. Isso não elimina fraudes, erros de projeto ou perdas de preço." />}
              {step === 1 && <Quiz number={2} title="Volatilidade" prompt="O ativo caiu 18% visualmente. O que a queda comprova?" options={["Que a volatilidade pode criar movimentos rápidos; a estratégia e o tamanho da posição importam.", "Que comprar tudo corrige a perda.", "Que toda queda é temporária."]} selected={selected} correct={0} onSelect={answer} feedback="Exato. Volatilidade mede a intensidade das oscilações, não prevê recuperação nem lucro." />}

              {showShock && !draft.cryptoValleyShockHandled && (
                <section className="mt-5 rounded-2xl border border-rose-300/30 bg-rose-300/[0.07] p-4">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-rose-200">EVENTO-SURPRESA · -28% VISUAL</p><h3 className="mt-1 font-semibold text-white">O gráfico despencou após uma notícia fictícia.</h3><p className="mt-2 text-sm text-slate-300">O preço oficial da carteira não mudou. Como decidir com segurança?</p>
                  <div className="mt-3 grid gap-2">{["Vender tudo sem analisar.", "Revisar exposição, fonte da notícia e limite de risco antes de decidir.", "Emprestar dinheiro para aumentar a posição."].map((option, index) => <button key={option} type="button" onClick={() => handleShock(index)} className={`rounded-xl border px-3 py-3 text-left text-xs ${shockChoice === index ? index === 1 ? "border-emerald-300/40 bg-emerald-300/[0.08]" : "border-amber-300/30 bg-amber-300/[0.06]" : "border-white/10"}`}>{option}</button>)}</div>
                  {shockChoice !== null && <p role="status" className={`mt-3 text-xs leading-5 ${shockChoice === 1 ? "text-emerald-200" : "text-amber-100"}`}>{shockChoice === 1 ? "Boa decisão: confirme informações e mantenha o tamanho da posição compatível com sua tolerância." : "Evite decisões impulsivas ou alavancagem. Tente novamente."}</p>}
                </section>
              )}

              {step === 2 && <Quiz number={3} title="Riscos e golpes" prompt="Qual situação exige mais cautela?" options={["Uma explicação técnica clara.", "Custódia protegida e diversificação.", "Promessa de retorno garantido, urgência e pedido de chave secreta."]} selected={selected} correct={2} onSelect={answer} feedback="Correto. Promessas de lucro, pressão e solicitação de chaves são sinais de golpe. Chave privada nunca deve ser compartilhada." />}

              {step === 3 && (
                <div className="mt-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-cyan-300">DESAFIO 4 DE 4</p><h2 className="mt-1 text-xl font-semibold text-white">Justifique uma compra</h2>
                  <label className="mt-4 block"><span className="text-xs text-slate-300">Criptomoeda fictícia</span><select value={selectedCode} onChange={(event) => setSelectedCode(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white">{coins.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.name}</option>)}</select></label>
                  <p className="mt-3 text-xs text-slate-400">Saldo {formatCurrencyFromCents(available)} · Preço oficial {formatCurrencyFromCents(officialPrice)}</p>
                  <textarea rows={4} maxLength={280} minLength={20} value={draft.cryptoValleyJustification} onChange={(event) => setDraft((value) => ({ ...value, cryptoValleyJustification: event.target.value }))} placeholder="Explique utilidade, volatilidade, tamanho e riscos..." className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/40" />
                  <div className="mt-4 flex flex-wrap gap-3">{simulation ? <RpgHomeBroker investments={coins} simulation={simulation} initialInvestmentId={coin?.id} profile={draft.profile} justification={draft.cryptoValleyJustification} requiresJustification event={simulation.pendingEvent ?? simulation.confirmedEvent ?? createPeriodEvent(simulation.seed, Math.min(simulation.currentPeriodIndex + 1, 6))} onExecuted={recordPurchase} onRejected={() => {
                    if (!completed.includes("purchase")) {
                      setDraft((value) =>
                        recordFirstAttempt(value, "crypto:purchase", false),
                      );
                    }
                  }} /> : <Link href="/mercado" className="inline-flex min-h-11 items-center rounded-xl bg-cyan-300 px-5 text-sm font-bold text-[#07111f]">Iniciar simulação</Link>}</div>
                  {bought && <p role="status" className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-300/[0.07] p-4 text-sm text-emerald-100">Compra registrada com preço oficial, saldo validado e justificativa salva.</p>}
                </div>
              )}
              {current !== "purchase" && isCorrect && (step !== 1 || draft.cryptoValleyShockHandled) && <button type="button" onClick={() => { setSelected(null); setShock(false); setStep((value) => value + 1); }} className="mt-5 min-h-11 rounded-xl bg-cyan-300 px-5 text-sm font-bold text-[#07111f]">Próximo desafio</button>}
            </section>

            <aside className="space-y-4">
              <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5"><p className="text-[10px] font-bold tracking-[0.16em] text-cyan-300">COTAÇÃO DEMONSTRATIVA</p><div className="mt-1 flex items-end justify-between"><h2 className="text-lg font-semibold text-white">{coin?.code}</h2><p className={`text-lg font-bold ${showShock ? "text-rose-200" : "text-cyan-200"}`}>{formatCurrencyFromCents(visualPrice)}</p></div><Spark values={chart} shock={showShock} /><p className="text-[10px] leading-4 text-slate-500">Oscilações da missão e evento-surpresa são visuais. Ordens usam exclusivamente o preço oficial da rodada.</p></section>
              <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5"><h2 className="text-sm font-semibold text-white">Criptos 100% fictícias</h2><div className="mt-3 grid gap-2">{coins.map((item) => <button key={item.code} type="button" onClick={() => setSelectedCode(item.code)} className={`rounded-xl border p-3 text-left ${item.code === selectedCode ? "border-cyan-300/35 bg-cyan-300/[0.06]" : "border-white/[0.08]"}`}><p className="text-xs font-bold text-white">{item.code} · {item.name}</p><p className="mt-1 text-[10px] text-slate-400">{item.summary.map((metric) => `${metric.label} ${metric.value}`).join(" · ")}</p></button>)}</div></section>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function Quiz({ number, title, prompt, options, selected, correct, onSelect, feedback }: { number: number; title: string; prompt: string; options: readonly string[]; selected: number | null; correct: number; onSelect: (index: number) => void; feedback: string }) {
  return <div className="mt-6"><p className="text-[10px] font-bold tracking-[0.18em] text-cyan-300">DESAFIO {number} DE 4</p><h2 className="mt-1 text-xl font-semibold text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{prompt}</p><div className="mt-4 grid gap-3">{options.map((option, index) => <button key={option} type="button" onClick={() => onSelect(index)} className={`rounded-xl border px-4 py-3 text-left text-sm leading-6 ${selected === index ? index === correct ? "border-emerald-300/50 bg-emerald-300/[0.09] text-emerald-100" : "border-amber-300/35 bg-amber-300/[0.06] text-amber-100" : "border-white/10 bg-white/[0.02] text-slate-300"}`}>{option}</button>)}</div>{selected !== null && <p role="status" className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${selected === correct ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100" : "border-amber-300/25 bg-amber-300/[0.06] text-amber-100"}`}><strong>{selected === correct ? "Muito bem! " : "Tente novamente. "}</strong>{selected === correct ? feedback : "Revise os riscos; não há penalidade."}</p>}</div>;
}

function Spark({ values, shock }: { values: number[]; shock: boolean }) {
  const min = Math.min(...values), max = Math.max(...values), range = max - min || 1;
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 280},${90 - ((value - min) / range) * 70}`).join(" ");
  return <svg viewBox="0 0 280 100" role="img" aria-label="Gráfico demonstrativo da oscilação fictícia" className="my-3 h-32 w-full"><polyline points={points} fill="none" stroke={shock ? "#fb7185" : "#67e8f9"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
