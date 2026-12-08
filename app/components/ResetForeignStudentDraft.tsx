"use client";

import { useEffect } from "react";
import { useChallengeDraft } from "../lib/challenge-draft";

export default function ResetForeignStudentDraft({
  userId,
}: {
  userId: string | null;
}) {
  const { activeOwnerId, deactivateStudentScope } = useChallengeDraft();

  useEffect(() => {
    if (activeOwnerId && activeOwnerId !== userId) {
      deactivateStudentScope(activeOwnerId);
    }
  }, [activeOwnerId, deactivateStudentScope, userId]);

  return null;
}
