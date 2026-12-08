import assert from "node:assert/strict";
import test from "node:test";
import {
  buildStudentProgressSummary,
  getRiskAdjustedReturn,
  isStudentProgressSummary,
} from "../app/lib/studentProgressSummary";
import { INVESTMENTS } from "../app/data/investments";
import { createInitialSimulationState } from "../app/lib/simulationEngine";

test("student summary contains current educational and financial progress", () => {
  const investment = INVESTMENTS[0];
  const simulationState = createInitialSimulationState(
    "teacher-summary-test",
    [investment],
    { [investment.id]: 100_000 },
    100_000,
  );
  const summary = buildStudentProgressSummary({
    name: "Aluno",
    avatarId: "bull",
    xp: 150,
    achievements: ["first-portfolio", "invalid"],
    initialQuizScore: 70,
    finalQuizScore: null,
    analyzedInvestmentIds: [investment.id],
    simulationState,
  });

  assert.equal(summary.xp, 150);
  assert.deepEqual(summary.achievementIds, ["first-portfolio"]);
  assert.equal(summary.completedMissionIds.includes("first-portfolio"), true);
  assert.equal(summary.initialCapitalCents, 100_000);
  assert.equal(summary.portfolioValueCents, 100_000);
  assert.equal(summary.diversificationClasses, 1);
  assert.equal(isStudentProgressSummary(summary), true);
});

test("summary validation rejects malformed or oversized learner payloads", () => {
  const summary = buildStudentProgressSummary({
    name: "",
    avatarId: "",
    xp: 0,
    achievements: [],
    initialQuizScore: null,
    finalQuizScore: null,
    analyzedInvestmentIds: [],
    simulationState: null,
  });

  assert.equal(isStudentProgressSummary(summary), true);
  assert.equal(
    isStudentProgressSummary({ ...summary, maxConcentrationPercent: 101 }),
    false,
  );
  assert.equal(isStudentProgressSummary({ ...summary, xp: -1 }), false);
});

test("risk-adjusted return uses drawdown as the risk denominator", () => {
  const summary = buildStudentProgressSummary({
    name: "",
    avatarId: "",
    xp: 0,
    achievements: [],
    initialQuizScore: null,
    finalQuizScore: null,
    analyzedInvestmentIds: [],
    simulationState: null,
  });

  assert.equal(
    getRiskAdjustedReturn({
      ...summary,
      returnPercent: 12,
      maxDrawdownPercent: 4,
    }),
    3,
  );
});
