"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { PLAYER_AVATARS } from "../components/PlayerProfile";
import RpgHomeBroker from "../components/RpgHomeBroker";
import ThemeToggle from "../components/ThemeToggle";
import { INVESTMENTS } from "../data/investments";
import { getDemonstrativeQuoteCents } from "../lib/animatedMarket";
import { useChallengeDraft } from "../lib/challenge-draft";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import {
  recordFirstAttempt,
  type RpgFirstAttemptId,
} from "../lib/rpgProgress";
import { initializeJourneyPortfolio } from "../lib/stockCityTrading";

const CANDIDATE_CODES = ["AURR3", "BRVL3", "CINT3"];
const CHALLENGE_IDS = ["fundamentals", "indicators", "comparison", "purchase"] as const;

export default function StockCityPage() {
  const { draft, setDraft } = useChallengeDraft();
  const completed = draft.stockCityChallengeAnswers;
  const initialStep = CHALLENGE_IDS.findIndex((id) => !completed.includes(id));
  const [step, setStep] = useState(initialStep >= 0 ? initialStep : 3);
  const [selected, setSelected] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [selectedCode, setSelectedCode] = useState(
    draft.stockCitySelectedInvestmentId || CANDIDATE_CODES[0],
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [error, setError] = useState("");
  const companies = useMemo(
    () =>
      CANDIDATE_CODES.map((code) =>
        INVESTMENTS.find((item) => item.code === code),
      ).filter((item) => item !== undefined),
    [],
  );
  const selectedCompany =
    companies.find((item) => item.code === selectedCode) ?? companies[0];
  const simulation = draft.simulationState;
  const snapshot = simulation?.history.at(-1);
  const officialAsset = snapshot?.assets.find(
    (asset) => asset.investmentId === selectedCompany?.id,
  );
  const officialPriceCents =
    officialAsset?.simulatedPriceCents ??
    Math.round((selectedCompany?.price ?? 0) * 100);
  const visualPriceCents = getDemonstrativeQuoteCents(
    officialPriceCents,
    simulation?.seed ?? "cidade-bolsa",
    selectedCompany?.id ?? "",
    tick,
  );
  const visualHistory = Array.from({ length: 8 }, (_, index) =>
    getDemonstrativeQuoteCents(
      officialPriceCents,
      simulation?.seed ?? "cidade-bolsa",
      selectedCompany?.id ?? "",
      Math.max(0, tick - 7 + index),
    ),
  );
  const availableCents = snapshot
    ? snapshot.cashCents + (snapshot.availableIncomeCents ?? 0)
    : 0;
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const isComplete = draft.stockCityQuestCompleted;
  const currentId = CHALLENGE_IDS[step];
  const correct = step === 0 || step === 2 ? 1 : 0;
  const isCorrect = selected === correct;

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setTick((value) => value + 1),
      2400,
    );
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const classroom = draft.classroomSettings;
    if (draft.rpgPortfolioInitialized || !classroom) return;
    setDraft((current) => ({
      ...current,
      simulationState: initializeJourneyPortfolio(current.simulationState, classroom),
      rpgPortfolioInitialized: true,
    }));
  }, [draft.classroomSettings, draft.rpgPortfolioInitialized, setDraft]);

  function answer(index: number) {
    setSelected(index);
    setDraft((current) => {
      const withAttempt = current.stockCityChallengeAnswers.includes(currentId)
        ? current
        : recordFirstAttempt(
            current,
            `city:${currentId}` as RpgFirstAttemptId,
            index === correct,
          );
      if (index !== correct) return withAttempt;
      const answers = withAttempt.stockCityChallengeAnswers.includes(currentId)
        ? withAttempt.stockCityChallengeAnswers
        : [...withAttempt.stockCityChallengeAnswers, currentId];
      return {
        ...withAttempt,
        stockCityChallengeAnswers: answers,
        stockCityQuestCompleted: answers.length === CHALLENGE_IDS.length,
      };
    });
  }

  function advance() {
    setSelected(null);
    setError("");
    setStep((value) => Math.min(value + 1, CHALLENGE_IDS.length - 1));
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <header className="border-b border-white/[0.08] bg-[#081321]/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:inline">{draft.xp} XP</span>
            <ThemeToggle />
            <Link href="/turma" className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-300">Mapa</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-300/[0.09] via-[#0c1929] to-sky-300/[0.05] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-violet-300">REGIÃO 03 · CIDADE DA BOLSA</p>
              <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Empresas disputam seu investimento</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Capitã Valéria fará você olhar além da cotação: resultados, indicadores e riscos precisam justificar a escolha.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
              <span className="text-3xl">{avatar.emoji}</span>
              <p className="text-xs text-slate-300">{completed.length}/{CHALLENGE_IDS.length} desafios</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2" aria-label="Progresso da Cidade da Bolsa">
            {CHALLENGE_IDS.map((id, index) => <span key={id} className={`h-2 flex-1 rounded-full ${completed.includes(id) ? "bg-emerald-300" : index === step ? "bg-violet-300" : "bg-white/10"}`} />)}
          </div>
        </section>

        {isComplete ? (
          <section className="mt-6 rounded-3xl border border-emerald-300/25 bg-emerald-300/[0.06] p-8 text-center">
            <div className="text-7xl" aria-hidden="true">🏙️</div>
            <h2 className="mt-4 text-2xl font-bold text-white">A Cidade da Bolsa foi conquistada!</h2>
            <p role="status" className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Compra registrada na carteira pelo preço oficial. O Distrito Imobiliário foi desbloqueado.</p>
            <p className="mt-2 text-sm text-emerald-200">Saldo disponível: {formatCurrencyFromCents(availableCents)} · Posição: {officialAsset?.units ?? 0} ação(ões) de {selectedCompany?.code}</p>
            <Link href="/turma" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-emerald-400 px-6 text-sm font-bold text-[#07111f]">Voltar ao mapa</Link>
          </section>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5 sm:p-7">
              <div className="flex gap-4 rounded-2xl border border-violet-300/15 bg-violet-300/[0.04] p-4">
                <span className="text-4xl" aria-hidden="true">🧑‍✈️</span>
                <div>
                  <p className="text-xs font-bold text-violet-200">Capitã Valéria</p>
                  <p className="mt-1 text-sm leading-6 text-slate-200">
                    {step === 0 && "Uma cotação alta não revela se a empresa é saudável. Comece pelos resultados."}
                    {step === 1 && "Indicadores ajudam a comparar preço, eficiência e distribuição de resultados."}
                    {step === 2 && "Compare as três empresas. Nenhum indicador isolado decide sozinho."}
                    {step === 3 && "Antes de comprar, escreva sua tese. Ela é tão importante quanto a ordem."}
                  </p>
                </div>
              </div>

              {step === 0 && (
                <Quiz
                  number={1}
                  title="Lucro, receita e dívida"
                  prompt="Uma empresa aumenta a receita, mas seu lucro cai e sua dívida cresce. Qual leitura é mais cuidadosa?"
                  options={["A empresa está melhor, pois toda receita vira lucro.", "A expansão precisa ser analisada junto de margens, dívida e capacidade de pagamento.", "Dívida nunca importa quando a receita cresce."]}
                  selected={selected}
                  correct={1}
                  onSelect={answer}
                  feedback="Correto. Receita, lucro e dívida contam partes diferentes da história. Crescer deixando margens piores ou dívida elevada pode aumentar o risco."
                />
              )}
              {step === 1 && (
                <Quiz
                  number={2}
                  title="P/L, ROE e dividendos"
                  prompt="Qual interpretação combina melhor esses indicadores?"
                  options={["P/L compara preço e lucro, ROE mede retorno sobre patrimônio, e dividendos são distribuições — nenhum garante rentabilidade futura.", "Um P/L baixo e um ROE alto garantem lucro amanhã.", "Dividendos elevados significam risco zero."]}
                  selected={selected}
                  correct={0}
                  onSelect={answer}
                  feedback="Exato. P/L, ROE e dividendos oferecem perspectivas distintas e precisam ser comparados com histórico, setor e riscos."
                />
              )}
              {step === 2 && (
                <div className="mt-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-violet-300">DESAFIO 3 DE 4</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Compare empresas fictícias</h2>
                  <p className="mt-2 text-sm text-slate-400">Qual é a melhor conclusão? Consulte os painéis ao lado.</p>
                  <div className="mt-4 grid gap-3">
                    {[
                      "Escolher a empresa de menor P/L sem observar lucro ou dívida.",
                      "Comparar setor, fundamentos, valuation e riscos antes de escolher.",
                      "Preferir sempre a maior cotação.",
                    ].map((option, index) => (
                      <button key={option} type="button" onClick={() => answer(index)} className={`rounded-xl border px-4 py-3 text-left text-sm ${selected === index ? index === 1 ? "border-emerald-300/50 bg-emerald-300/[0.08]" : "border-amber-300/35 bg-amber-300/[0.06]" : "border-white/10 bg-white/[0.02] text-slate-300"}`}>
                        {option}
                      </button>
                    ))}
                  </div>
                  <Feedback selected={selected} correct={1} feedback="Correto. Empresas precisam ser comparadas por qualidade dos resultados, dívida, valuation e contexto do setor." />
                </div>
              )}
              {step === 3 && (
                <div className="mt-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-violet-300">DESAFIO 4 DE 4</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Comprar ações com justificativa</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">A ordem usa o preço oficial de {formatCurrencyFromCents(officialPriceCents)}. O preço oscilante é apenas demonstrativo.</p>
                  <label className="mt-4 block">
                    <span className="text-xs font-semibold text-slate-300">Escolha a empresa</span>
                    <select value={selectedCode} onChange={(event) => setSelectedCode(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white">
                      {companies.map((company) => <option key={company.code} value={company.code}>{company.code} · {company.name}</option>)}
                    </select>
                  </label>
                  <label className="mt-4 block">
                    <span className="text-xs font-semibold text-slate-300">Justificativa da compra</span>
                    <textarea maxLength={280} minLength={20} rows={4} value={draft.stockCityPurchaseJustification} onChange={(event) => setDraft((current) => ({ ...current, stockCityPurchaseJustification: event.target.value }))} placeholder="Explique fundamentos, indicadores e riscos..." className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-white outline-none focus:border-violet-300/50" />
                  </label>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span>Saldo: {formatCurrencyFromCents(availableCents)}</span>
                  </div>
                  {simulation && (
                    <div className="mt-4">
                      <RpgHomeBroker
                        investments={companies}
                        simulation={simulation}
                        initialInvestmentId={selectedCompany?.id}
                        profile={draft.profile}
                        justification={draft.stockCityPurchaseJustification}
                        requiresJustification
                        onExecuted={(nextState) => {
                          setDraft((current) => {
                            const answers = current.stockCityChallengeAnswers.includes("purchase")
                              ? current.stockCityChallengeAnswers
                              : [...current.stockCityChallengeAnswers, "purchase"];
                            const withAttempt = current.stockCityChallengeAnswers.includes("purchase")
                              ? current
                              : recordFirstAttempt(current, "city:purchase", true);
                            return {
                              ...withAttempt,
                              stockCitySelectedInvestmentId:
                                companies.find(
                                  (item) =>
                                    item.id === nextState.investorDecisions.at(-1)?.trades[0]?.investmentId,
                                )?.code ?? selectedCompany?.code ?? CANDIDATE_CODES[0],
                              simulationState: nextState,
                              stockCityChallengeAnswers: answers,
                              stockCityQuestCompleted: CHALLENGE_IDS.every((id) => answers.includes(id)),
                            };
                          });
                          setError("");
                        }}
                        onRejected={(message) => {
                          setError(message);
                          if (!completed.includes("purchase")) {
                            setDraft((current) =>
                              recordFirstAttempt(current, "city:purchase", false),
                            );
                          }
                        }}
                      />
                    </div>
                  )}
                  {!simulation && <Link href="/mercado" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-violet-400 px-5 text-sm font-bold text-[#07111f]">Iniciar simulação da turma</Link>}
                  {error && <p role="alert" className="mt-4 rounded-xl border border-amber-300/25 bg-amber-300/[0.06] p-4 text-sm text-amber-100">{error}</p>}
                </div>
              )}

              {currentId !== "purchase" && isCorrect && <button type="button" onClick={advance} className="mt-5 min-h-11 rounded-xl bg-violet-400 px-5 text-sm font-bold text-[#07111f]">Próximo desafio</button>}
            </section>

            <aside className="space-y-4">
              <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.16em] text-sky-300">COTAÇÃO DEMONSTRATIVA</p>
                    <h2 className="mt-1 text-lg font-semibold text-white">{selectedCompany?.code}</h2>
                  </div>
                  <p className="text-lg font-bold text-emerald-200">{formatCurrencyFromCents(visualPriceCents)}</p>
                </div>
                <SparkChart values={visualHistory} />
                <p className="text-[10px] leading-4 text-slate-500">Oscilação visual apenas. Patrimônio e compra continuam pelo preço oficial da rodada.</p>
              </section>
              <section className="rounded-3xl border border-white/[0.09] bg-[#0c1929] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Empresas e indicadores</h2>
                  <button type="button" onClick={() => setDetailsOpen((value) => !value)} className="text-xs font-semibold text-sky-200">{detailsOpen ? "Recolher" : "Ver detalhes"}</button>
                </div>
                <div className="mt-4 grid gap-3">
                  {companies.map((company) => (
                    <button key={company.id} type="button" onClick={() => { setSelectedCode(company.code); setDetailsOpen(true); }} className={`rounded-xl border p-3 text-left ${selectedCompany?.id === company.id ? "border-violet-300/35 bg-violet-300/[0.06]" : "border-white/[0.08] bg-white/[0.02]"}`}>
                      <div className="flex justify-between gap-2">
                        <p className="text-xs font-bold text-white">{company.code}</p>
                        <p className="text-[10px] text-slate-400">{company.summary.map((metric) => `${metric.label} ${metric.value}`).join(" · ")}</p>
                      </div>
                      {detailsOpen && selectedCompany?.id === company.id && <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-3">{company.details[0].fields.slice(1, 15).map((field) => <div key={field.label}><dt className="text-[9px] text-slate-500">{field.label}</dt><dd className="text-[10px] text-slate-200">{field.value}</dd></div>)}</dl>}
                    </button>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function Quiz({ number, title, prompt, options, selected, correct, onSelect, feedback }: { number: number; title: string; prompt: string; options: readonly string[]; selected: number | null; correct: number; onSelect: (index: number) => void; feedback: string }) {
  return <div className="mt-6"><p className="text-[10px] font-bold tracking-[0.18em] text-violet-300">DESAFIO {number} DE 4</p><h2 className="mt-1 text-xl font-semibold text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{prompt}</p><div className="mt-4 grid gap-3">{options.map((option, index) => <button key={option} type="button" onClick={() => onSelect(index)} className={`rounded-xl border px-4 py-3 text-left text-sm leading-6 ${selected === index ? index === correct ? "border-emerald-300/50 bg-emerald-300/[0.09] text-emerald-100" : "border-amber-300/35 bg-amber-300/[0.06] text-amber-100" : "border-white/10 bg-white/[0.02] text-slate-300"}`}>{option}</button>)}</div><Feedback selected={selected} correct={correct} feedback={feedback} /></div>;
}

function Feedback({ selected, correct, feedback }: { selected: number | null; correct: number; feedback: string }) {
  if (selected === null) return null;
  const ok = selected === correct;
  return <p role="status" className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${ok ? "border-emerald-300/30 bg-emerald-300/[0.07] text-emerald-100" : "border-amber-300/25 bg-amber-300/[0.06] text-amber-100"}`}><strong>{ok ? "Muito bem! " : "Tente novamente. "}</strong>{ok ? feedback : "Revise os fundamentos apresentados. Não há penalidade por errar."}</p>;
}

function SparkChart({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 280},${90 - ((value - min) / range) * 70}`).join(" ");
  return <svg viewBox="0 0 280 100" role="img" aria-label="Oscilação visual demonstrativa da cotação" className="my-3 h-32 w-full"><polyline points={points} fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><line x1="0" y1="90" x2="280" y2="90" stroke="rgba(148,163,184,0.2)" /></svg>;
}
