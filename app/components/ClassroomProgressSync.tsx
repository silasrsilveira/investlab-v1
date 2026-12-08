"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useChallengeDraft } from "../lib/challenge-draft";
import { SIMULATION_PERIODS } from "../lib/simulationEngine";
import type { ParticipantStatus } from "../lib/classroomTypes";

export default function ClassroomProgressSync() {
  const pathname = usePathname();
  const { draft, isHydrated } = useChallengeDraft();
  const [syncError, setSyncError] = useState("");
  const simulation = draft.simulationState;
  const status: ParticipantStatus = !simulation
    ? "not_started"
    : simulation.currentPeriodIndex >= SIMULATION_PERIODS.length - 1
      ? "completed"
      : "in_progress";

  useEffect(() => {
    if (
      !isHydrated ||
      !draft.ownerId ||
      !draft.classroomSettings ||
      status === "not_started"
    ) {
      return;
    }
    let active = true;
    void fetch("/api/student/progress", {
      method: "POST",
      headers: {
        "x-investlab-status": status,
        "x-investlab-classroom": draft.classroomSettings.id,
        "x-investlab-owner": draft.ownerId,
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Falha ao sincronizar o status da turma.");
        }
        const result: { error?: string } = await response.json();
        if (result.error) throw new Error(result.error);
        if (active) setSyncError("");
      })
      .catch(() => {
        if (active) {
          setSyncError(
            "Não foi possível atualizar o status da turma. Verifique sua conexão e tente novamente navegando para outra etapa.",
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
