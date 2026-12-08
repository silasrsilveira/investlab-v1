"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CAMPAIGN_MISSIONS, getCompletedMissions } from "../lib/missionCampaign";
import { useChallengeDraft } from "../lib/challenge-draft";

export default function MissionCampaignPanel({
  participantName = "",
}: {
  participantName?: string;
}) {
  const { draft, setDraft } = useChallengeDraft();
  const router = useRouter();
  const completed = useMemo(
    () =>
      new Set(
        getCompletedMissions({
          name: draft.name,
          avatarId: draft.avatarId,
          initialQuizScore: draft.initialQuizScore,
          analyzedInvestmentIds: draft.analyzedInvestmentIds,
          simulationState: draft.simulationState,
          finalQuizScore: draft.finalQuizScore,
        }),
      ),
    [draft],
  );
  const currentIndex = CAMPAIGN_MISSIONS.findIndex(
    (mission) => !completed.has(mission.id),
  );
  const currentMission =
    currentIndex >= 0 ? CAMPAIGN_MISSIONS[currentIndex] : null;
  const nextMission =
    currentIndex >= 0
      ? CAMPAIGN_MISSIONS.slice(currentIndex + 1).find(
          (mission) => !completed.has(mission.id),
        ) ?? null
      : null;
  const completedCount = completed.size;
  const progressPercent = (completedCount / CAMPAIGN_MISSIONS.length) * 100;

  function continueMission() {
    if (!currentMission) {
      router.push("/resultado");
      return;
    }
    if (!draft.name.trim() && participantName.trim()) {
      setDraft((current) => ({ ...current, name: participantName.trim() }));
    }
    router.push(currentMission.href);
  }

  return (
    <section
      aria-labelledby="campaign-title"
      className="mb-8 rounded-2xl border border-sky-300/15 bg-[#0c1929]/85 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-sky-300">
            JORNADA GAMIFICADA
          </p>
          <h2 id="campaign-title" className="mt-1 text-lg font-semibold text-white">
            {currentMission
              ? `Missão ${currentIndex + 1} de ${CAMPAIGN_MISSIONS.length}: ${currentMission.title}`
              : "Todas as missões concluídas"}
          </h2>
        </div>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300">
          {completedCount}/{CAMPAIGN_MISSIONS.length} concluídas
        </span>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.08]"
        role="progressbar"
        aria-label="Progresso das missões"
        aria-valuemin={0}
        aria-valuemax={CAMPAIGN_MISSIONS.length}
        aria-valuenow={completedCount}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-300 transition-[width]"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {currentMission ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-4">
            <p className="text-[10px] font-semibold tracking-wide text-emerald-200">
              OBJETIVO ATUAL
            </p>
            <p className="mt-1 text-sm leading-5 text-slate-200">
              {currentMission.objective}
            </p>
            <button
              type="button"
              onClick={continueMission}
              className="mt-3 inline-flex min-h-9 items-center rounded-lg bg-emerald-400 px-3 text-xs font-semibold text-[#07111f] hover:bg-emerald-300"
            >
              Continuar missão
            </button>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-[10px] font-semibold tracking-wide text-slate-500">
              PRÓXIMA MISSÃO
            </p>
            {nextMission ? (
              <>
                <p className="mt-1 text-sm font-semibold text-slate-200">
                  {nextMission.icon} {nextMission.title}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {nextMission.objective}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-slate-300">
                Depois desta etapa, você terá concluído a jornada.
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-4 text-sm text-emerald-100">
          Parabéns! Você concluiu as nove missões da jornada.
        </p>
      )}

      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {CAMPAIGN_MISSIONS.map((mission, index) => {
          const isComplete = completed.has(mission.id);
          const isCurrent = currentMission?.id === mission.id;
          return (
            <li key={mission.id}>
              <div
                aria-current={isCurrent ? "step" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                  isComplete
                    ? "border-emerald-300/15 bg-emerald-300/[0.035] text-emerald-100"
                    : isCurrent
                      ? "border-sky-300/25 bg-sky-300/[0.045] text-sky-100"
                      : "border-white/[0.06] bg-white/[0.015] text-slate-400"
                }`}
              >
                <span aria-hidden="true">{isComplete ? "✓" : mission.icon}</span>
                <span className="min-w-0 flex-1 truncate">
                  {String(index + 1).padStart(2, "0")} · {mission.title}
                </span>
                <span className="shrink-0 text-[10px]">
                  {isComplete
                    ? "Concluída"
                    : isCurrent
                      ? "Atual"
                      : mission.relatedAchievement
                        ? "Medalha"
                        : "+50 XP"}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[11px] leading-5 text-slate-500">
        O progresso é salvo automaticamente. Resultados negativos fazem parte do aprendizado e não impedem nenhuma missão.
      </p>
    </section>
  );
}
