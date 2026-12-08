export function getStudentDraftStorageKey(userId: string) {
  return `investlab-challenge-draft:${userId}`;
}

export function getOwnedStudentDraft<T extends { ownerId: string | null }>(
  savedDraft: T | null,
  userId: string,
  emptyDraft: T,
): T {
  if (savedDraft?.ownerId === userId) return savedDraft;
  return { ...emptyDraft, ownerId: userId };
}
