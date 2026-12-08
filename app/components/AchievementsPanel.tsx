"use client";

import { ACHIEVEMENTS } from "../lib/achievementSystem";
import { useChallengeDraft } from "../lib/challenge-draft";

export default function AchievementsPanel() {
  const { draft, activeOwnerId } = useChallengeDraft();
  const unlocked = new Set(
    draft.ownerId === activeOwnerId && activeOwnerId
      ? draft.achievements
      : [],
  );

  return (
    <section
      aria-labelledby="achievements-title"
      className="mb-12 rounded-3xl border border-white/[0.09] bg-[#0c1929]/80 p-5 shadow-xl shadow-black/10 sm:p-7 lg:p-8"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-amber-300">
            CONQUISTAS
          </p>
          <h2
            id="achievements-title"
            className="mt-1 text-lg font-semibold text-white sm:text-xl"
          >
            Medalhas da sua jornada
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Cada conquista desbloqueada vale 50 XP.
          </p>
        </div>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300">
          {unlocked.size} de {ACHIEVEMENTS.length} desbloqueadas
        </span>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ACHIEVEMENTS.map((achievement) => {
          const isUnlocked = unlocked.has(achievement.id);
          return (
            <li
              key={achievement.id}
              className={`flex min-h-28 gap-3 rounded-2xl border p-4 transition ${
                isUnlocked
                  ? "border-amber-300/20 bg-amber-300/[0.045]"
                  : "border-white/[0.07] bg-white/[0.02] opacity-70"
              }`}
            >
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                  isUnlocked ? "bg-amber-300/10" : "bg-white/[0.04] grayscale"
                }`}
                aria-hidden="true"
              >
                {achievement.icon}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h3
                    className={`text-sm font-semibold ${
                      isUnlocked ? "text-amber-100" : "text-slate-300"
                    }`}
                  >
                    {achievement.title}
                  </h3>
                  <span
                    className={`text-[10px] font-medium ${
                      isUnlocked ? "text-emerald-300" : "text-slate-500"
                    }`}
                  >
                    {isUnlocked ? "Desbloqueada" : "Bloqueada"}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {achievement.description}
                </p>
                <p className="mt-2 text-[10px] font-semibold text-emerald-300">
                  +50 XP
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
