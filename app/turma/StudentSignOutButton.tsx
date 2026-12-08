"use client";

import { signOutAction } from "../acesso/actions";
import { useChallengeDraft } from "../lib/challenge-draft";

export default function StudentSignOutButton({ userId }: { userId: string }) {
  const { deactivateStudentScope } = useChallengeDraft();

  return (
    <form
      action={signOutAction}
      onSubmit={() => deactivateStudentScope(userId)}
    >
      <button
        type="submit"
        className="min-h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 hover:bg-white/[0.04]"
      >
        Sair
      </button>
    </form>
  );
}
