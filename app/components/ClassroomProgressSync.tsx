"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useChallengeDraft } from "../lib/challenge-draft";
import { SIMULATION_PERIODS } from "../lib/simulationEngine";
import type { ParticipantStatus } from "../lib/classroomTypes";
import { buildStudentProgressSummary } from "../lib/studentProgressSummary";

export default function ClassroomProgressSync() {
  const pathname = usePathname();
  const { draft, isHydrated } = useChallengeDraft();
  const [syncError, setSyncError] = useState("");
  const simulation = draft.simulationState;
  const summary = useMemo(
    () =>
      buildStudentProgressSummary({
        name: draft.name,
        avatarId: draft.avatarId,
        xp: draft.xp,
        achievements: draft.achievements,
        initialQuizScore: draft.initialQuizScore,
        finalQuizScore: draft.finalQuizScore,
        analyzedInvestmentIds: draft.analyzedInvestmentIds,
        simulationState: simulation,
      }),
    [draft, simulation],
  );
  const status: ParticipantStatus = !simulation
    ? "not_started"
    : simulation.currentPeriodIndex >= SIMULATION_PERIODS.length - 1
      ? "completed"
      : "in_progress";

  useEffect(() => {
    if (
      !isHydrated ||
      !draft.ownerId ||
      !draft.classroomSettings
    ) {
      return;
    }
    let active = true;
    void fetch("/api/student/progress", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        status,
        classroomId: draft.classroomSettings.id,
        ownerId: draft.ownerId,
        summary,
      }),
    })
      .then(async (response) => {
        const result: { error?: string } = await response.json();
        if (!response.ok || result.error) {
          throw new Error(result.error ?? "Falha ao sincronizar o progresso da turma.");
        }
        if (active) setSyncError("");
      })
      .catch(() => {
        if (active) {
          setSyncError(
            "Não foi possível salvar seu progresso da turma. Verifique sua conexão e tente novamente navegando para outra etapa.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [
    draft.classroomSettings,
    draft.ownerId,
    isHydrated,
    pathname,
    summary,
    status,
  ]);

  if (!syncError) return null;
  return (
    <p
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-xl rounded-xl border border-amber-300/30 bg-[#0c1929] p-3 text-xs leading-5 text-amber-100 shadow-xl sm:inset-x-auto sm:right-4"
    >
      {syncError}
    </p>
  );
}
