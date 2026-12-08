import assert from "node:assert/strict";
import test from "node:test";
import { INVESTMENTS } from "../data/investments";
import {
  getCapitalAllocationProgress,
  getRpgChallengeProgress,
  recordFirstAttempt,
  RPG_FIRST_ATTEMPT_IDS,
  type RpgChallengeProgressInput,
} from "./rpgProgress";
import { createInitialSimulationState } from "./simulationEngine";

function completeChallengeProgress(): RpgChallengeProgressInput {
  const idsFor = (prefix: string) =>
    RPG_FIRST_ATTEMPT_IDS
      .filter((id) => id.startsWith(`${prefix}:`))
      .map((id) => id.slice(prefix.length + 1));

  return {
    firstAttemptRecordedIds: [...RPG_FIRST_ATTEMPT_IDS],
    firstAttemptErrors: [],
    firstAttemptHistoryIncomplete: false,
    villageChallengeAnswers: idsFor("village"),
    fixedIncomeChallengeAnswers: idsFor("fortress"),
    stockCityChallengeAnswers: idsFor("city"),
    realEstateChallengeAnswers: idsFor("district"),
    cryptoValleyChallengeAnswers: idsFor("crypto").filter((id) => id !== "shock"),
    cryptoValleyShockHandled: true,
    crisisTerritoryChallengeAnswers: idsFor("crisis"),
    investorTowerChallengeAnswers: idsFor("tower"),
  };
}

test("first-attempt errors persist across retries and block Platina", () => {
  const progressBeforeFirstAttempt = {
    ...completeChallengeProgress(),
    firstAttemptRecordedIds: RPG_FIRST_ATTEMPT_IDS.filter(
      (id) => id !== "village:save-or-invest",
    ),
  };
  const firstTry = recordFirstAttempt(
    progressBeforeFirstAttempt,
    "village:save-or-invest",
    false,
  );
  const retry = recordFirstAttempt(
    firstTry,
    "village:save-or-invest",
    true,
  );

  assert.deepEqual(retry.firstAttemptErrors, ["village:save-or-invest"]);
  assert.equal(getRpgChallengeProgress(retry).perfectRun, false);
  assert.equal(getRpgChallengeProgress(completeChallengeProgress()).perfectRun, true);
});

test("incomplete legacy attempt history cannot qualify for Platina", () => {
  const legacy = {
    ...completeChallengeProgress(),
    firstAttemptHistoryIncomplete: true,
  };

  assert.equal(getRpgChallengeProgress(legacy).perfectRun, false);
});

test("capital objective uses an exact 80 percent threshold and preserves its peak", () => {
  const simulation = createInitialSimulationState(
    "rpg-capital-progress",
    INVESTMENTS,
    {},
    100_000,
  );
  const snapshot = simulation.history[0];
  const belowTarget = {
    ...simulation,
    history: [{ ...snapshot, investedValueCents: 79_999, cashCents: 20_001 }],
  };
  const atTarget = {
    ...simulation,
    history: [{ ...snapshot, investedValueCents: 80_000, cashCents: 20_000 }],
  };

  assert.equal(getCapitalAllocationProgress(belowTarget).remainingCents, 1);
  assert.equal(getCapitalAllocationProgress(belowTarget).goalReached, false);
  assert.equal(getCapitalAllocationProgress(atTarget).goalReached, true);

  const afterSale = {
    ...simulation,
    history: [{ ...snapshot, investedValueCents: 0, cashCents: 100_000 }],
  };
  const persistedPeak = getCapitalAllocationProgress(afterSale, 80_000);
  assert.equal(persistedPeak.currentInvestedPercent, 0);
  assert.equal(persistedPeak.goalReached, true);
});
