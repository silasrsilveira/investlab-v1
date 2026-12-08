import assert from "node:assert/strict";
import test from "node:test";
import {
  CAMPAIGN_MISSIONS,
  JOURNEY_REGIONS,
  getCompletedMissions,
  getCompletedJourneyMissions,
  getCurrentJourneyMission,
  isJourneyRegionUnlocked,
  getStudentJourneyStatus,
  getMissionXpReward,
  type MissionProgressInput,
} from "../app/lib/missionCampaign";
import { getEligibleAchievements } from "../app/lib/achievementSystem";
import { createInitialSimulationState } from "../app/lib/simulationEngine";

const emptyProgress: MissionProgressInput = {
  name: "",
  avatarId: "bull",
  initialQuizScore: null,
  analyzedInvestmentIds: [],
  simulationState: null,
  finalQuizScore: null,
};

test("campaign defines the nine ordered learning missions", () => {
  assert.deepEqual(
    CAMPAIGN_MISSIONS.map((mission) => mission.title),
    [
      "Vila do Investidor",
      "Fortaleza da Renda Fixa",
      "Cidade da Bolsa",
      "Primeira Carteira",
      "Distrito Imobiliário",
      "Território das Crises",
      "Vale Cripto",
      "Simulação Final",
      "Quiz Final",
    ],
  );
});

test("journey map groups every existing mission into seven regions", () => {
  assert.deepEqual(
    JOURNEY_REGIONS.map((region) => region.title),
    [
      "Vila do Investidor",
      "Fortaleza da Renda Fixa",
      "Cidade da Bolsa",
      "Distrito Imobiliário",
      "Vale Cripto",
      "Território das Crises",
      "Torre do Investidor",
    ],
  );
  assert.deepEqual(
    JOURNEY_REGIONS.flatMap((region) => region.missionIds).sort(),
    CAMPAIGN_MISSIONS.map((mission) => mission.id).sort(),
  );
});

test("missions complete only from recorded learner progress", () => {
  assert.deepEqual(getCompletedMissions(emptyProgress), []);
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      name: "Ana",
      villageQuestCompleted: true,
      initialQuizScore: 0,
      analyzedInvestmentIds: ["asset-1"],
    }),
    ["identity", "initial-quiz", "market-analysis"],
  );
});

test("legacy quiz, analysis and crisis activity cannot skip RPG regions", () => {
  const legacyProgress: MissionProgressInput = {
    ...emptyProgress,
    initialQuizScore: 100,
    analyzedInvestmentIds: ["asset-1"],
    simulationState: {
      currentPeriodIndex: 6,
      history: [{ periodIndex: 0 }, { periodIndex: 6 }],
      investorDecisions: [{ eventId: "crise-cambial" }],
    },
    finalQuizScore: 100,
    investorTowerChallengesCompleted: true,
  };

  assert.deepEqual(getCompletedJourneyMissions(legacyProgress), []);
  assert.equal(isJourneyRegionUnlocked("investor-village", legacyProgress), true);
  assert.equal(
    isJourneyRegionUnlocked("fixed-income-fortress", legacyProgress),
    false,
  );
  assert.equal(isJourneyRegionUnlocked("investor-tower", legacyProgress), false);
  assert.equal(getCurrentJourneyMission(legacyProgress)?.href, "/vila-investidor");
});

test("RPG regions unlock in order from their own challenge progress", () => {
  const progress: MissionProgressInput = {
    ...emptyProgress,
    villageQuestCompleted: true,
  };
  assert.equal(
    isJourneyRegionUnlocked("fixed-income-fortress", progress),
    true,
  );
  assert.equal(isJourneyRegionUnlocked("stock-market-city", progress), false);
  assert.equal(getCurrentJourneyMission(progress)?.href, "/fortaleza-renda-fixa");

  progress.fixedIncomeQuestCompleted = true;
  assert.equal(isJourneyRegionUnlocked("stock-market-city", progress), true);
  assert.equal(
    isJourneyRegionUnlocked("real-estate-district", progress),
    false,
  );

  progress.stockCityQuestCompleted = true;
  progress.simulationState = {
    currentPeriodIndex: 0,
    history: [{ periodIndex: 0 }],
    investorDecisions: [],
  };
  assert.equal(
    isJourneyRegionUnlocked("real-estate-district", progress),
    true,
  );
  assert.equal(getCurrentJourneyMission(progress)?.href, "/distrito-imobiliario");

  progress.realEstateQuestCompleted = true;
  assert.equal(isJourneyRegionUnlocked("crypto-valley", progress), true);
  assert.equal(isJourneyRegionUnlocked("crisis-territory", progress), false);
  progress.cryptoValleyQuestCompleted = true;
  assert.equal(isJourneyRegionUnlocked("crisis-territory", progress), true);
  assert.equal(isJourneyRegionUnlocked("investor-tower", progress), false);

  progress.crisisTerritoryQuestCompleted = true;
  progress.simulationState = {
    currentPeriodIndex: 6,
    history: [{ periodIndex: 0 }, { periodIndex: 6 }],
    investorDecisions: [],
  };
  assert.equal(isJourneyRegionUnlocked("investor-tower", progress), true);
  assert.equal(getCurrentJourneyMission(progress)?.href, "/torre-investidor");
});

test("village mission stays completed for legacy awarded progress", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      name: "Ana",
      missionXpAwarded: ["identity"],
    }),
    ["identity"],
  );
});

test("fixed-income quest completes the fortress mission without quiz score", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      fixedIncomeQuestCompleted: true,
    }),
    ["initial-quiz"],
  );
});

test("stock city quest completes the analysis mission", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      stockCityQuestCompleted: true,
    }),
    ["market-analysis"],
  );
});

test("real estate quest completes the district mission", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      realEstateQuestCompleted: true,
    }),
    ["first-market-day"],
  );
});

test("legacy first market day rewards remain completed", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      missionXpAwarded: ["first-market-day"],
      simulationState: null,
    }),
    ["first-market-day"],
  );
});

test("crypto valley quest completes the wealth mission", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      cryptoValleyQuestCompleted: true,
    }),
    ["wealth-management"],
  );
});

test("crisis territory quest completes the crisis mission", () => {
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      crisisTerritoryQuestCompleted: true,
    }),
    ["economic-crisis"],
  );
});

test("decisions, crisis events and full simulation determine later missions", () => {
  const simulation: NonNullable<MissionProgressInput["simulationState"]> = {
    currentPeriodIndex: 6,
    history: [{ periodIndex: 0 }, { periodIndex: 6 }],
    investorDecisions: [
      { eventId: "dados-mistos" },
      { eventId: "crise-cambial" },
      { eventId: "expansao" },
    ],
  };
  assert.deepEqual(
    getCompletedMissions({
      ...emptyProgress,
      simulationState: simulation,
      finalQuizScore: 0,
      investorTowerChallengesCompleted: true,
      capitalAllocationGoalReached: true,
    }),
    [
      "first-portfolio",
      "economic-crisis",
      "final-simulation",
      "final-quiz",
    ],
  );
});

test("final mission waits for both the tower challenges and completed simulation", () => {
  const completedSimulation: NonNullable<
    MissionProgressInput["simulationState"]
  > = {
    currentPeriodIndex: 6,
    history: [{ periodIndex: 0 }, { periodIndex: 6 }],
    investorDecisions: [],
  };
  assert.equal(
    getCompletedMissions({
      ...emptyProgress,
      simulationState: completedSimulation,
      finalQuizScore: 90,
    }).includes("final-quiz"),
    false,
  );
  assert.equal(
    getCompletedMissions({
      ...emptyProgress,
      simulationState: completedSimulation,
      finalQuizScore: 90,
      investorTowerChallengesCompleted: true,
      capitalAllocationGoalReached: true,
    }).includes("final-quiz"),
    true,
  );
});

test("final quiz mission requires the council but not an additional allocation", () => {
  const completedSimulation: NonNullable<
    MissionProgressInput["simulationState"]
  > = {
    currentPeriodIndex: 6,
    history: [{ periodIndex: 0 }, { periodIndex: 6 }],
    investorDecisions: [],
  };

  assert.equal(
    getCompletedMissions({
      ...emptyProgress,
      simulationState: completedSimulation,
      finalQuizScore: 90,
      investorTowerChallengesCompleted: true,
    }).includes("final-quiz"),
    true,
  );
});

test("journey completion does not require the optional 80 percent allocation goal", () => {
  const initialState = createInitialSimulationState(
    "journey-allocation-test",
    [],
    {},
    100_000,
  );
  const completedState = {
    ...initialState,
    currentPeriodIndex: 6,
    history: [
      ...initialState.history.map((snapshot) => ({
        ...snapshot,
        investedValueCents: 80_000,
      })),
      {
        ...initialState.history[0],
        periodIndex: 6,
        investedValueCents: 80_000,
      },
    ],
  };
  const completedProgress: MissionProgressInput = {
    ...emptyProgress,
    initialQuizScore: 80,
    finalQuizScore: 90,
    villageQuestCompleted: true,
    fixedIncomeQuestCompleted: true,
    stockCityQuestCompleted: true,
    realEstateQuestCompleted: true,
    cryptoValleyQuestCompleted: true,
    crisisTerritoryQuestCompleted: true,
    investorTowerChallengesCompleted: true,
    simulationState: completedState,
  };

  assert.equal(
    getCompletedJourneyMissions(completedProgress).includes("final-quiz"),
    true,
  );
  assert.equal(
    getCompletedJourneyMissions({
      ...completedProgress,
      simulationState: {
        ...completedState,
        history: completedState.history.map((snapshot) => ({
          ...snapshot,
          investedValueCents: 79_999,
        })),
      },
    }).includes("final-quiz"),
    true,
  );
});

test("Platina requires a perfect first-attempt RPG run", () => {
  assert.equal(
    getEligibleAchievements(null, { perfectRpgRun: true }).includes("rpg-platinum"),
    true,
  );
  assert.equal(
    getEligibleAchievements(null, { perfectRpgRun: false }).includes("rpg-platinum"),
    false,
  );
});

test("legend medal requires completed simulation, tower challenges and final quiz", () => {
  const simulation = createInitialSimulationState(
    "tower-achievement-test",
    [],
    {},
    100_000,
  );
  const progress = {
    investorTowerChallengeAnswers: [
      "diversification",
      "concentration",
      "crisis",
      "compound-interest",
      "long-term",
    ],
    finalQuizScore: 80,
    capitalAllocationGoalReached: true,
  };
  assert.equal(
    getEligibleAchievements(simulation, progress).includes("investlab-legend"),
    false,
  );
  assert.equal(
    getEligibleAchievements(
      { ...simulation, currentPeriodIndex: 6 },
      progress,
    ).includes("investlab-legend"),
    true,
  );
  assert.equal(
    getEligibleAchievements(
      { ...simulation, currentPeriodIndex: 6 },
      { ...progress, capitalAllocationGoalReached: false },
    ).includes("investlab-legend"),
    true,
  );
});

test("mission XP does not duplicate XP already granted by its medal", () => {
  assert.equal(getMissionXpReward("first-portfolio", ["first-portfolio"]), 0);
  assert.equal(getMissionXpReward("final-simulation", ["long-term-vision"]), 0);
  assert.equal(getMissionXpReward("first-portfolio", []), 50);
  assert.equal(getMissionXpReward("wealth-management", ["crypto-scout"]), 0);
  assert.equal(
    getMissionXpReward("economic-crisis", ["resilient-commander"]),
    0,
  );
  assert.equal(getMissionXpReward("final-quiz", ["investlab-legend"]), 0);
  assert.equal(getMissionXpReward("market-analysis", []), 50);
});

test("teacher completion status waits for all nine RPG missions", () => {
  assert.equal(
    getStudentJourneyStatus({ completedMissionCount: 0, hasStarted: false }),
    "not_started",
  );
  assert.equal(
    getStudentJourneyStatus({ completedMissionCount: 1, hasStarted: true }),
    "in_progress",
  );
  assert.equal(
    getStudentJourneyStatus({ completedMissionCount: 8, hasStarted: true }),
    "in_progress",
  );
  assert.equal(
    getStudentJourneyStatus({ completedMissionCount: 9, hasStarted: true }),
    "completed",
  );
});
