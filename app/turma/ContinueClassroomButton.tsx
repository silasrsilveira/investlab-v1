"use client";

import { useRouter } from "next/navigation";
import { useChallengeDraft } from "../lib/challenge-draft";
import type { ClassroomSettings } from "../lib/classroomTypes";

export default function ContinueClassroomButton({
  classroomSettings,
  participantName,
}: {
  classroomSettings: ClassroomSettings;
  participantName: string;
}) {
  const { draft, setDraft } = useChallengeDraft();
  const router = useRouter();

  function continueJourney() {
    setDraft((current) => ({
      ...current,
      classroomSettings,
      name: current.name.trim() ? current.name : participantName,
      ...(!current.simulationState
        ? {
            capitalChoice: "outro",
            customCapital: (classroomSettings.initialCapitalCents / 100).toFixed(2),
          }
        : {}),
    }));
    router.push(draft.simulationState ? "/simulacao" : "/desafio");
  }

  return (
    <button
      type="button"
      onClick={continueJourney}
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-300 px-5 text-sm font-bold text-[#07111f] hover:bg-emerald-200"
    >
      {draft.simulationState ? "Continuar sua jornada" : "Iniciar com as configurações da turma"}
    </button>
  );
}
