"use client";

import { useRouter } from "next/navigation";
import {
  CAMPAIGN_MISSIONS,
  getCompletedJourneyMissions,
  JOURNEY_REGIONS,
  isJourneyRegionUnlocked,
} from "../lib/missionCampaign";
import { useChallengeDraft } from "../lib/challenge-draft";
import { getRpgChallengeProgress } from "../lib/rpgProgress";

export default function RpgProgressFooter() {
  const { draft } = useChallengeDraft();
  const router = useRouter();
  const completed = new Set(getCompletedJourneyMissions(draft));
  const completedRegionCount = JOURNEY_REGIONS.filter((region) =>
    region.missionIds.every((id) => completed.has(id)),
  ).length;
  const currentRegionIndex = JOURNEY_REGIONS.findIndex(
    (region) => !region.missionIds.every((id) => completed.has(id)),
  );
  const challengeProgress = getRpgChallengeProgress(draft);

  function openRegion(regionIndex: number) {
    const region = JOURNEY_REGIONS[regionIndex];
    if (!region || !isJourneyRegionUnlocked(region.id, draft)) return;
    const nextMission = CAMPAIGN_MISSIONS.find(
      (mission) =>
        region.missionIds.includes(mission.id) && !completed.has(mission.id),
    );
    const mission =
      nextMission ??
      CAMPAIGN_MISSIONS.find((item) => region.missionIds.includes(item.id));
    if (mission) router.push(mission.href);
  }

  return (
    <footer
      aria-label="Progresso RPG e desbloqueios"
      className="border-t border-white/[0.08] bg-[#07111f] px-4 py-6 text-slate-100 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-sky-300">
              JORNADA RPG
            </p>
            <h2 className="mt-1 text-sm font-semibold text-white">
              {completedRegionCount}/{JOURNEY_REGIONS.length} regiões concluídas
              {currentRegionIndex >= 0
                ? ` · atual: ${JOURNEY_REGIONS[currentRegionIndex].title}`
                : " · jornada concluída"}
            </h2>
          </div>
          <p className="text-xs font-semibold text-amber-200">
            {challengeProgress.firstTryCompletedCount}/{challengeProgress.totalCount} na primeira tentativa rumo à Platina
          </p>
        </div>

        <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {JOURNEY_REGIONS.map((region, index) => {
            const isCompleted = region.missionIds.every((id) =>
              completed.has(id),
            );
            const isUnlocked = isJourneyRegionUnlocked(region.id, draft);
            const isCurrent = currentRegionIndex === index;
            const regionMissionCount = region.missionIds.filter((id) =>
              completed.has(id),
            ).length;

            return (
              <li key={region.id}>
                <button
                  type="button"
                  disabled={!isUnlocked}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => openRegion(index)}
                  className={`flex min-h-[76px] w-full items-center gap-2 rounded-xl border p-2 text-left transition ${
                    isCompleted
                      ? "border-emerald-300/25 bg-emerald-300/[0.05]"
                      : isCurrent
                        ? "border-sky-300/40 bg-sky-300/[0.07]"
                        : "border-white/[0.08] bg-white/[0.02]"
                  } disabled:cursor-not-allowed disabled:opacity-45`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {isCompleted ? "✓" : isUnlocked ? region.icon : "🔒"}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold leading-4 text-white">
                      {region.title}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-slate-400">
                      {isCompleted
                        ? "Concluída · revisitar"
                        : isUnlocked
                          ? isCurrent
                            ? `${regionMissionCount}/${region.missionIds.length} missões`
                            : "Disponível"
                          : "Bloqueada"}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-[10px] leading-4 text-slate-500">
          Regiões concluídas podem ser revisitadas. As próximas só abrem após a
          conclusão sequencial; suas tentativas permanecem registradas.
        </p>
      </div>
    </footer>
  );
}
