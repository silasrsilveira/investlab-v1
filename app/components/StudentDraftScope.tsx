"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useChallengeDraft } from "../lib/challenge-draft";
import type { ClassroomSettings } from "../lib/classroomTypes";

export default function StudentDraftScope({
  userId,
  classroomSettings,
  children,
}: {
  userId: string;
  classroomSettings: ClassroomSettings;
  children: ReactNode;
}) {
  const {
    draft,
    isHydrated,
    activeOwnerId,
    activateStudentScope,
  } = useChallengeDraft();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const isReady =
    isHydrated &&
    activeOwnerId === userId &&
    draft.ownerId === userId &&
    draft.classroomSettings?.id === classroomSettings.id;

  useEffect(() => {
    if (!isHydrated || isReady) return;
    if (!activateStudentScope(userId, classroomSettings)) {
      queueMicrotask(() => setFailed(true));
    }
  }, [
    activateStudentScope,
    attempt,
    classroomSettings,
    isHydrated,
    isReady,
    userId,
  ]);

  if (isReady) return children;

  if (failed) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
        <div className="mx-auto max-w-xl rounded-2xl border border-rose-300/20 bg-[#0c1929] p-6">
          <p role="alert" className="text-sm leading-6 text-rose-200">
            Não foi possível carregar o progresso desta conta neste navegador.
            Seus dados de outra conta não foram utilizados. Verifique o
            armazenamento local e tente novamente.
          </p>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
            className="mt-4 min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]"
          >
            Tentar novamente
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-xl text-sm text-slate-400" aria-busy="true">
        Carregando seu progresso...
      </div>
    </main>
  );
}
