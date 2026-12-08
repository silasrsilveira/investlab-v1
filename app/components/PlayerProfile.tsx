"use client";

import { useChallengeDraft } from "../lib/challenge-draft";

export const PLAYER_AVATARS = [
  { id: "bull", emoji: "🐂", label: "Touro", tone: "bg-emerald-400/10" },
  { id: "fox", emoji: "🦊", label: "Raposa", tone: "bg-amber-400/10" },
  { id: "owl", emoji: "🦉", label: "Coruja", tone: "bg-sky-400/10" },
  { id: "bear", emoji: "🐻", label: "Urso", tone: "bg-orange-400/10" },
  { id: "lion", emoji: "🦁", label: "Leão", tone: "bg-yellow-400/10" },
  { id: "shark", emoji: "🦈", label: "Tubarão", tone: "bg-violet-400/10" },
] as const;

export const PLAYER_LEVELS = [
  { name: "Estagiário", minXp: 0 },
  { name: "Analista", minXp: 100 },
  { name: "Gestor", minXp: 500 },
  { name: "Lenda da Faria Lima", minXp: 1000 },
] as const;

export default function PlayerProfile({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { draft, setDraft } = useChallengeDraft();
  const currentLevelIndex = PLAYER_LEVELS.reduce(
    (index, level, candidateIndex) =>
      draft.xp >= level.minXp ? candidateIndex : index,
    0,
  );
  const currentLevel = PLAYER_LEVELS[currentLevelIndex];
  const nextLevel = PLAYER_LEVELS[currentLevelIndex + 1];
  const progress = nextLevel
    ? ((draft.xp - currentLevel.minXp) /
        (nextLevel.minXp - currentLevel.minXp)) *
      100
    : 100;
  const selectedAvatar =
    PLAYER_AVATARS.find((avatar) => avatar.id === draft.avatarId) ??
    PLAYER_AVATARS[0];

  return (
    <section
      aria-labelledby="player-profile-title"
      className={
        embedded
          ? "mt-6 border-t border-white/[0.08] pt-5"
          : "mb-12 rounded-3xl border border-white/[0.09] bg-[#0c1929]/80 p-5 shadow-xl shadow-black/10 sm:p-7 lg:p-8"
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
        <div>
          <div className="flex items-center gap-3">
            <div
              className={`flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl ${selectedAvatar.tone}`}
              aria-hidden="true"
            >
              {selectedAvatar.emoji}
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-300">
                SEU PERFIL
              </p>
              <h2
                id="player-profile-title"
                className="mt-1 text-lg font-semibold text-white sm:text-xl"
              >
                {embedded
                  ? "Sua identidade de investidor"
                  : "Monte sua identidade de investidor"}
              </h2>
            </div>
          </div>
          {embedded && (
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Escolha um avatar e um codinome para personalizar sua jornada.
            </p>
          )}

          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-medium text-slate-300">
              Escolha seu avatar
            </legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
              {PLAYER_AVATARS.map((avatar) => {
                const isSelected = draft.avatarId === avatar.id;
                return (
                  <label
                    key={avatar.id}
                    className={`flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border transition focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-300 ${
                      isSelected
                        ? "border-emerald-300/50 bg-emerald-300/[0.08]"
                        : "border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.045]"
                    }`}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="player-avatar"
                      value={avatar.id}
                      checked={isSelected}
                      onChange={() =>
                        setDraft((current) => ({
                          ...current,
                          avatarId: avatar.id,
                        }))
                      }
                    />
                    <span className="text-2xl" aria-hidden="true">
                      {avatar.emoji}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {avatar.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5">
            <label
              htmlFor="investor-codename"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Codinome do investidor{" "}
              <span className="font-normal text-slate-500">(opcional)</span>
            </label>
            <input
              id="investor-codename"
              name="investorCodename"
              type="text"
              autoComplete="nickname"
              maxLength={24}
              value={draft.codename}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  codename: event.target.value,
                }))
              }
              placeholder="Ex.: Mestre dos Dividendos"
              className="w-full rounded-xl border border-white/10 bg-[#081321] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-emerald-300/50 focus:ring-2 focus:ring-emerald-300/10"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#081321]/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {draft.codename.trim() || "Investidor"} · nível atual
              </p>
              <p className="mt-1 text-xl font-semibold text-white">
                {currentLevel.name}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] px-3 py-2 text-right">
              <p className="text-[10px] font-medium tracking-wide text-emerald-200">
                XP
              </p>
              <p className="text-lg font-semibold text-emerald-300">
                {draft.xp.toLocaleString("pt-BR")}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between gap-3 text-[11px] text-slate-500">
              <span>{currentLevel.name}</span>
              <span>
                {nextLevel
                  ? `${draft.xp} / ${nextLevel.minXp} XP para ${nextLevel.name}`
                  : "Nível máximo"}
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-white/[0.08]"
              role="progressbar"
              aria-label="Progresso para o próximo nível"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-300 transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <ol
            aria-label="Níveis do investidor"
            className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {PLAYER_LEVELS.map((level, index) => {
              const isCurrent = currentLevelIndex === index;
              const isUnlocked = draft.xp >= level.minXp;
              return (
                <li
                  key={level.name}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`rounded-xl border px-3 py-3 ${
                    isCurrent
                      ? "border-emerald-300/30 bg-emerald-300/[0.07]"
                      : "border-white/[0.06] bg-white/[0.02]"
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent ? "text-emerald-200" : "text-slate-300"
                    }`}
                  >
                    {level.name}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {index === 0 ? "Início" : `${level.minXp} XP`}
                  </p>
                  <span className="sr-only">
                    {isUnlocked ? "Desbloqueado" : "Bloqueado"}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
