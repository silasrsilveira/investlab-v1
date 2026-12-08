"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ACHIEVEMENTS } from "../lib/achievementSystem";
import { PLAYER_LEVELS } from "../lib/playerLevels";
import {
  CAMPAIGN_MISSIONS,
  JOURNEY_REGIONS,
  getCompletedJourneyMissions,
  type JourneyRegion,
} from "../lib/missionCampaign";
import { useChallengeDraft } from "../lib/challenge-draft";
import {
  getCapitalAllocationProgress,
  getRpgChallengeProgress,
} from "../lib/rpgProgress";
import { formatCurrencyFromCents } from "../lib/portfolio-allocation";
import { PLAYER_AVATARS } from "./PlayerProfile";

export default function MissionCampaignPanel({
  participantName = "",
}: {
  participantName?: string;
}) {
  const { draft, setDraft, activeOwnerId } = useChallengeDraft();
  const router = useRouter();
  const completed = useMemo(
    () =>
      new Set(
        getCompletedJourneyMissions(draft),
      ),
    [draft],
  );
  const regionCompleted = (region: JourneyRegion) =>
    region.missionIds.every((id) => completed.has(id));
  const currentRegionIndex = JOURNEY_REGIONS.findIndex(
    (region) => !regionCompleted(region),
  );
  const currentRegion =
    currentRegionIndex >= 0 ? JOURNEY_REGIONS[currentRegionIndex] : null;
  const currentMission = currentRegion
    ? CAMPAIGN_MISSIONS.find(
        (mission) =>
          currentRegion.missionIds.includes(mission.id) &&
          !completed.has(mission.id),
      ) ?? null
    : null;
  const completedCount = completed.size;
  const progressPercent = (completedCount / CAMPAIGN_MISSIONS.length) * 100;
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const level = PLAYER_LEVELS.reduce(
    (current, candidate) =>
      draft.xp >= candidate.minXp ? candidate : current,
    PLAYER_LEVELS[0],
  );
  const medals =
    draft.ownerId === activeOwnerId && activeOwnerId
      ? draft.achievements.length
      : 0;
  const challengeProgress = getRpgChallengeProgress(draft);
  const capitalProgress = getCapitalAllocationProgress(
    draft.simulationState,
    draft.capitalAllocationPeakCents,
  );
  const snapshot = draft.simulationState?.history.at(-1);
  const decisions = draft.simulationState?.investorDecisions ?? [];
  const nextMissions = CAMPAIGN_MISSIONS.filter(
    (mission) => !completed.has(mission.id),
  ).slice(0, 3);

  function openRegion(region: JourneyRegion) {
    const mission =
      CAMPAIGN_MISSIONS.find(
        (candidate) =>
          region.missionIds.includes(candidate.id) &&
          !completed.has(candidate.id),
      ) ??
      CAMPAIGN_MISSIONS.find((candidate) =>
        region.missionIds.includes(candidate.id),
      );
    if (!mission) return;
    if (!draft.name.trim() && participantName.trim()) {
      setDraft((current) => ({ ...current, name: participantName.trim() }));
    }
    router.push(mission.href);
  }

  return (
    <section
      aria-labelledby="journey-map-title"
      className="mb-8 overflow-hidden rounded-3xl border border-sky-300/15 bg-[#0a1726] shadow-2xl shadow-black/15"
    >
      <div className="border-b border-white/[0.08] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex size-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 text-3xl shadow-lg ${avatar.tone}`}
              aria-hidden="true"
            >
              {avatar.emoji}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-sky-300">
                MAPA DA JORNADA
              </p>
              <h2
                id="journey-map-title"
                className="mt-1 truncate text-xl font-semibold text-white"
              >
                {draft.codename.trim() || draft.name || "Investidor"} ·{" "}
                {level.name}
              </h2>
            </div>
            <div className="mt-4 rounded-xl border border-amber-300/15 bg-amber-300/[0.04] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-amber-200">
                  RUMO À PLATINA
                </p>
                <p className="text-xs font-semibold text-slate-200">
                  {challengeProgress.firstTryCompletedCount}/{challengeProgress.totalCount} na primeira tentativa
                </p>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]"
                role="progressbar"
                aria-label="Progresso rumo à Platina"
                aria-valuemin={0}
                aria-valuemax={challengeProgress.totalCount}
                aria-valuenow={challengeProgress.firstTryCompletedCount}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-cyan-300"
                  style={{
                    width: `${(challengeProgress.firstTryCompletedCount / challengeProgress.totalCount) * 100}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-[10px] text-slate-400">
                {draft.achievements.includes("rpg-platinum")
                  ? "Platina conquistada!"
                  : challengeProgress.firstAttemptHistoryIncomplete
                    ? "O histórico anterior não permite verificar a primeira tentativa em todos os desafios."
                    : challengeProgress.firstAttemptErrorCount > 0
                      ? `${challengeProgress.firstAttemptErrorCount} erro(s) na primeira tentativa permanecem registrados.`
                      : "Acerte os desafios na primeira tentativa para conquistar a medalha."}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Metric label="Nível" value={level.name.split(" ")[0]} />
            <Metric label="XP" value={draft.xp.toLocaleString("pt-BR")} />
            <Metric label="Medalhas" value={`${medals}/${ACHIEVEMENTS.length}`} />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div
            className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-white/[0.08]"
            role="progressbar"
            aria-label="Progresso da jornada"
            aria-valuemin={0}
            aria-valuemax={CAMPAIGN_MISSIONS.length}
            aria-valuenow={completedCount}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-300 transition-[width]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-semibold text-slate-300">
            {Math.round(progressPercent)}%
          </span>
        </div>
      </div>

      <div className="relative isolate min-h-96 overflow-hidden bg-[#0b2030]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_78%,rgba(52,211,153,0.18),transparent_24%),radial-gradient(circle_at_53%_47%,rgba(56,189,248,0.12),transparent_28%),radial-gradient(circle_at_88%_34%,rgba(244,63,94,0.12),transparent_24%),linear-gradient(135deg,#102f3a_0%,#0b2030_48%,#111a30_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-16 size-80 rounded-full border-[34px] border-emerald-300/[0.04]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-28 top-0 size-96 rounded-full border-[48px] border-violet-300/[0.035]"
        />

        <div className="relative hidden h-[500px] lg:block">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            <path
              d="M 12 78 C 18 72, 21 58, 28 52 S 35 72, 43 72 S 50 46, 57 45 S 61 78, 68 76 S 73 40, 80 38 S 86 58, 91 62"
              fill="none"
              stroke="rgba(226,232,240,0.12)"
              strokeWidth="1.1"
              strokeDasharray="2 2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 4 92 L 24 70 L 42 81 L 63 67 L 83 80 L 96 62"
              fill="none"
              stroke="rgba(56,189,248,0.08)"
              strokeWidth="5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {JOURNEY_REGIONS.map((region, index) => (
            <RegionButton
              key={region.id}
              region={region}
              index={index}
              completed={regionCompleted(region)}
              current={currentRegionIndex === index}
              locked={index > currentRegionIndex && !regionCompleted(region)}
              avatarEmoji={avatar.emoji}
              style={{
                left: `${region.position.x}%`,
                top: `${region.position.y}%`,
              }}
              onClick={() => openRegion(region)}
            />
          ))}
        </div>

        <ol className="relative space-y-3 p-4 sm:p-6 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute bottom-10 left-10 top-10 w-px bg-gradient-to-b from-emerald-300/60 via-sky-300/30 to-white/10"
          />
          {JOURNEY_REGIONS.map((region, index) => {
            const isComplete = regionCompleted(region);
            const isCurrent = currentRegionIndex === index;
            const isLocked = index > currentRegionIndex && !isComplete;
            return (
              <li key={region.id} className="relative pl-9">
                <span
                  className={`absolute left-2 top-5 z-10 flex size-7 items-center justify-center rounded-full border text-xs ${
                    isCurrent
                      ? "border-sky-200 bg-sky-400 text-[#07111f] shadow-[0_0_20px_rgba(56,189,248,0.5)]"
                      : isComplete
                        ? "border-emerald-200 bg-emerald-400 text-[#07111f]"
                        : "border-white/15 bg-[#0c1929] text-slate-500"
                  }`}
                  aria-hidden="true"
                >
                  {isComplete ? "✓" : index + 1}
                </span>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => openRegion(region)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                    isCurrent
                      ? "border-sky-300/50 bg-sky-300/[0.12] shadow-lg shadow-sky-950/30"
                      : isComplete
                        ? "border-emerald-300/20 bg-emerald-300/[0.06]"
                        : "border-white/[0.08] bg-[#0c1929]/80"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {region.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-white">
                      {region.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-400">
                      {isCurrent
                        ? `Atual · ${currentMission?.title ?? "Missão disponível"}`
                        : isComplete
                          ? "Região concluída · revisitar"
                          : "Região bloqueada"}
                    </span>
                  </span>
                  {isCurrent && (
                    <span
                      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-sky-200/40 bg-[#07111f] text-xl"
                      aria-label="Seu avatar"
                    >
                      {avatar.emoji}
                    </span>
                  )}
                  {!isCurrent && (
                    <span className="text-sm" aria-hidden="true">
                      {isLocked ? "🔒" : "›"}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] p-5 sm:p-6">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
            {currentRegion ? "PRÓXIMO DESTINO" : "JORNADA CONCLUÍDA"}
          </p>
          <p className="mt-1 text-sm font-semibold text-white">
            {currentRegion?.title ?? "A Torre foi conquistada!"}
          </p>
          {currentMission && (
            <p className="mt-1 text-xs leading-5 text-slate-400">
              {currentMission.objective}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() =>
            currentRegion ? openRegion(currentRegion) : router.push("/resultado")
          }
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-400 px-5 text-sm font-bold text-[#07111f] transition hover:bg-emerald-300"
        >
          {currentRegion ? "Abrir missão" : "Ver resultado"}
        </button>
      </div>
      <div className="grid gap-3 border-t border-white/[0.08] p-5 sm:grid-cols-2 sm:p-6">
        <section className="rounded-2xl border border-white/[0.08] bg-black/10 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-sky-200">
                EVOLUÇÃO PATRIMONIAL
              </p>
              <p className="mt-1 text-lg font-bold text-white">
                {snapshot
                  ? formatCurrencyFromCents(snapshot.portfolioValueCents)
                  : "Carteira não iniciada"}
              </p>
            </div>
            {snapshot && <JourneyValueChart values={draft.simulationState!.history.map((item) => item.portfolioValueCents)} />}
          </div>
          {draft.simulationState && snapshot ? (
            <p className="mt-2 text-xs text-slate-400">
              Investido agora: {formatCurrencyFromCents(snapshot.investedValueCents)} · Caixa:{" "}
              {formatCurrencyFromCents(capitalProgress.currentCashCents)} ·{" "}
              {capitalProgress.initialCapitalCents > 0
                ? `${((snapshot.portfolioValueCents / capitalProgress.initialCapitalCents - 1) * 100).toFixed(1).replace(".", ",")}% desde o início`
                : "sem capital inicial registrado"}
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              O patrimônio e os rendimentos aparecerão após iniciar a carteira.
            </p>
          )}
        </section>
        <section className="rounded-2xl border border-white/[0.08] bg-black/10 p-4">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-emerald-200">
            DECISÕES REGISTRADAS
          </p>
          <p className="mt-1 text-lg font-bold text-white">
            {decisions.length} decisão(ões)
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {decisions.flatMap((decision) => decision.trades).filter((trade) => trade.type === "BUY").length} compras ·{" "}
            {decisions.flatMap((decision) => decision.trades).filter((trade) => trade.type === "SELL").length} vendas ·{" "}
            {decisions.filter((decision) => decision.type === "HOLD").length} manutenções
          </p>
        </section>
        {nextMissions.length > 0 && (
          <section className="sm:col-span-2">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-emerald-200">
              PRÓXIMOS OBJETIVOS
            </p>
            <ol className="mt-2 grid gap-2 sm:grid-cols-3">
              {nextMissions.map((mission, index) => (
                <li
                  key={mission.id}
                  className={`rounded-xl border p-3 ${
                    index === 0
                      ? "border-emerald-300/25 bg-emerald-300/[0.05]"
                      : "border-white/[0.08] bg-white/[0.02]"
                  }`}
                >
                  <p className="text-[10px] font-semibold text-slate-400">
                    {index === 0 ? "PRÓXIMA MISSÃO" : `A SEGUIR · ${index + 1}`}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-white">
                    {mission.title}
                  </p>
                  <p className="mt-1 text-[10px] leading-4 text-slate-400">
                    {mission.objective}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      <p className="border-t border-white/[0.06] px-5 py-3 text-[11px] leading-5 text-slate-500 sm:px-6">
        Seu progresso é salvo para esta conta e esta turma, e cada região leva a
        uma missão já existente.
      </p>
    </section>
  );
}

function JourneyValueChart({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map(
      (value, index) =>
        `${(index / (values.length - 1)) * 120},${36 - ((value - min) / range) * 30}`,
    )
    .join(" ");

  return (
    <svg
      viewBox="0 0 120 40"
      role="img"
      aria-label="Evolução patrimonial registrada na simulação"
      className="h-10 w-28 shrink-0"
    >
      <polyline
        points={points}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-16 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2">
      <p className="text-[9px] font-medium tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 max-w-20 truncate text-sm font-semibold text-slate-100">
        {value}
      </p>
    </div>
  );
}

function RegionButton({
  region,
  index,
  completed,
  current,
  locked,
  avatarEmoji,
  style,
  onClick,
}: {
  region: JourneyRegion;
  index: number;
  completed: boolean;
  current: boolean;
  locked: boolean;
  avatarEmoji: string;
  style: React.CSSProperties;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={locked}
      onClick={onClick}
      style={style}
      aria-current={current ? "step" : undefined}
      className={`group absolute z-10 w-40 -translate-x-1/2 -translate-y-1/2 rounded-2xl border p-3 text-left shadow-xl backdrop-blur-sm transition hover:-translate-y-[54%] disabled:cursor-not-allowed disabled:hover:-translate-y-1/2 ${
        current
          ? "border-sky-200/60 bg-[#0b2940]/95 shadow-sky-950/60 ring-2 ring-sky-300/20"
          : completed
            ? "border-emerald-300/30 bg-[#0b2a2c]/90 hover:border-emerald-200/50"
            : locked
              ? "border-white/10 bg-[#101c28]/88 opacity-65 grayscale"
              : `border-white/15 bg-gradient-to-br ${region.tone} bg-[#0c1929]/95`
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`flex size-10 items-center justify-center rounded-xl text-2xl ${
            current || completed ? "bg-white/[0.08]" : "bg-black/10 grayscale"
          }`}
          aria-hidden="true"
        >
          {region.icon}
        </span>
        <span className="text-[10px] font-bold text-slate-500">
          {locked ? "🔒" : completed ? "✓" : `0${index + 1}`}
        </span>
      </div>
      <p className="mt-2 text-xs font-bold leading-4 text-white">
        {region.title}
      </p>
      <p
        className={`mt-1 text-[10px] font-semibold ${
          current
            ? "text-sky-200"
            : completed
              ? "text-emerald-200"
              : "text-slate-500"
        }`}
      >
        {current ? "REGIÃO ATUAL" : completed ? "CONCLUÍDA" : locked ? "BLOQUEADA" : "EXPLORAR"}
      </p>
      {current && (
        <span
          aria-label="Seu avatar está nesta região"
          className="absolute -right-3 -top-5 flex size-11 items-center justify-center rounded-full border-2 border-sky-200 bg-[#07111f] text-2xl shadow-[0_0_24px_rgba(56,189,248,0.55)]"
        >
          {avatarEmoji}
        </span>
      )}
    </button>
  );
}
