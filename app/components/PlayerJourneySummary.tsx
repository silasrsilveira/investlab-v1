"use client";

import { ACHIEVEMENTS } from "../lib/achievementSystem";
import { useChallengeDraft } from "../lib/challenge-draft";
import { PLAYER_AVATARS, PLAYER_LEVELS } from "./PlayerProfile";

export default function PlayerJourneySummary() {
  const { draft, activeOwnerId } = useChallengeDraft();
  const level = PLAYER_LEVELS.reduce(
    (current, candidate) =>
      draft.xp >= candidate.minXp ? candidate : current,
    PLAYER_LEVELS[0],
  );
  const avatar =
    PLAYER_AVATARS.find((item) => item.id === draft.avatarId) ??
    PLAYER_AVATARS[0];
  const achievements =
    draft.ownerId === activeOwnerId && activeOwnerId
      ? ACHIEVEMENTS.filter((item) => draft.achievements.includes(item.id))
      : [];

  return (
    <section
      aria-labelledby="student-progress-title"
      className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0c1929]/75 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl ${avatar.tone}`}
            aria-hidden="true"
          >
            {avatar.emoji}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-300">
              SEU PROGRESSO
            </p>
            <h2
              id="student-progress-title"
              className="mt-1 truncate text-base font-semibold text-white"
            >
              {draft.codename.trim() || draft.name || "Investidor"} · {level.name}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] px-3 py-2 text-right">
            <p className="text-[10px] font-medium tracking-wide text-emerald-200">
              XP
            </p>
            <p className="text-base font-semibold text-emerald-300">
              {draft.xp.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="rounded-xl border border-amber-300/15 bg-amber-300/[0.05] px-3 py-2 text-right">
            <p className="text-[10px] font-medium tracking-wide text-amber-200">
              MEDALHAS
            </p>
            <p className="text-base font-semibold text-amber-200">
              {achievements.length}/{ACHIEVEMENTS.length}
            </p>
          </div>
        </div>
      </div>

      {achievements.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Medalhas conquistadas">
          {achievements.map((achievement) => (
            <li
              key={achievement.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/15 bg-amber-300/[0.04] px-2.5 py-1.5 text-[11px] text-amber-100"
            >
              <span aria-hidden="true">{achievement.icon}</span>
              {achievement.title}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-slate-500">
          Suas medalhas conquistadas aparecerão aqui.
        </p>
      )}
    </section>
  );
}
