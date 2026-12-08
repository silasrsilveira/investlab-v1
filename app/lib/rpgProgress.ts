export const RPG_FIRST_ATTEMPT_IDS = [
  "village:save-or-invest",
  "village:risk-return",
  "village:inflation",
  "fortress:interest",
  "fortress:compare",
  "fortress:liquidity",
  "fortress:allocation",
  "city:fundamentals",
  "city:indicators",
  "city:comparison",
  "city:purchase",
  "district:fii",
  "district:indicators",
  "district:vacancy",
  "district:purchase",
  "crypto:blockchain",
  "crypto:volatility",
  "crypto:risks",
  "crypto:purchase",
  "crypto:shock",
  "crisis:drawdown",
  "crisis:macro",
  "crisis:decision",
  "crisis:rebalance",
  "tower:diversification",
  "tower:concentration",
  "tower:crisis",
  "tower:compound-interest",
  "tower:long-term",
] as const;

export type RpgFirstAttemptId = (typeof RPG_FIRST_ATTEMPT_IDS)[number];

export interface RpgAttemptTracking {
  firstAttemptRecordedIds: string[];
  firstAttemptErrors: string[];
  firstAttemptHistoryIncomplete: boolean;
}

export interface RpgChallengeProgressInput extends RpgAttemptTracking {
  villageChallengeAnswers: readonly string[];
  fixedIncomeChallengeAnswers: readonly string[];
  stockCityChallengeAnswers: readonly string[];
  realEstateChallengeAnswers: readonly string[];
  cryptoValleyChallengeAnswers: readonly string[];
  cryptoValleyShockHandled: boolean;
  crisisTerritoryChallengeAnswers: readonly string[];
  investorTowerChallengeAnswers: readonly string[];
}

export function recordFirstAttempt<T extends RpgAttemptTracking>(
  progress: T,
  challengeId: RpgFirstAttemptId,
  wasCorrect: boolean,
): T {
  if (progress.firstAttemptRecordedIds.includes(challengeId)) return progress;

  return {
    ...progress,
    firstAttemptRecordedIds: [
      ...progress.firstAttemptRecordedIds,
      challengeId,
    ],
    firstAttemptErrors: wasCorrect || progress.firstAttemptErrors.includes(challengeId)
      ? progress.firstAttemptErrors
      : [...progress.firstAttemptErrors, challengeId],
  };
}

export function getRpgChallengeProgress(
  progress: RpgChallengeProgressInput,
) {
  const completedIds = [
    ...progress.villageChallengeAnswers.map((id) => `village:${id}`),
    ...progress.fixedIncomeChallengeAnswers.map((id) => `fortress:${id}`),
    ...progress.stockCityChallengeAnswers.map((id) => `city:${id}`),
    ...progress.realEstateChallengeAnswers.map((id) => `district:${id}`),
    ...progress.cryptoValleyChallengeAnswers.map((id) => `crypto:${id}`),
    ...(progress.cryptoValleyShockHandled ? ["crypto:shock"] : []),
    ...progress.crisisTerritoryChallengeAnswers.map((id) => `crisis:${id}`),
    ...progress.investorTowerChallengeAnswers.map((id) => `tower:${id}`),
  ];
  const completed = new Set(completedIds);
  const recorded = new Set(progress.firstAttemptRecordedIds);
  const errors = new Set(progress.firstAttemptErrors);
  const firstTryCompleted = RPG_FIRST_ATTEMPT_IDS.filter(
    (id) => completed.has(id) && recorded.has(id) && !errors.has(id),
  ).length;

  return {
    completedCount: completed.size,
    totalCount: RPG_FIRST_ATTEMPT_IDS.length,
    firstTryCompletedCount: firstTryCompleted,
    firstAttemptErrorCount: errors.size,
    firstAttemptHistoryIncomplete: progress.firstAttemptHistoryIncomplete,
    perfectRun:
      completed.size === RPG_FIRST_ATTEMPT_IDS.length &&
      firstTryCompleted === RPG_FIRST_ATTEMPT_IDS.length &&
      !progress.firstAttemptHistoryIncomplete,
  };
}

export function getCapitalAllocationProgress(
  simulation: {
    initialCapitalCents: number;
    history: readonly {
      investedValueCents?: number;
      cashCents?: number;
      availableIncomeCents?: number;
    }[];
  } | null,
  persistedPeakCents = 0,
) {
  const initialCapitalCents = simulation?.initialCapitalCents ?? 0;
  const snapshots = simulation?.history ?? [];
  const current = snapshots.at(-1);
  const historicalPeakCents = snapshots.reduce(
    (maximum, snapshot) =>
      Math.max(maximum, snapshot.investedValueCents ?? 0),
    0,
  );
  const peakInvestedCents = Math.max(
    0,
    persistedPeakCents,
    historicalPeakCents,
    current?.investedValueCents ?? 0,
  );
  const targetCents = Math.ceil(initialCapitalCents * 0.8);

  return {
    initialCapitalCents,
    targetCents,
    currentInvestedCents: current?.investedValueCents ?? 0,
    currentCashCents:
      (current?.cashCents ?? 0) + (current?.availableIncomeCents ?? 0),
    currentInvestedPercent:
      initialCapitalCents > 0
        ? ((current?.investedValueCents ?? 0) / initialCapitalCents) * 100
        : 0,
    peakInvestedCents,
    peakInvestedPercent:
      initialCapitalCents > 0
        ? (peakInvestedCents / initialCapitalCents) * 100
        : 0,
    remainingCents: Math.max(0, targetCents - peakInvestedCents),
    goalReached:
      initialCapitalCents > 0 && peakInvestedCents >= targetCents,
  };
}
