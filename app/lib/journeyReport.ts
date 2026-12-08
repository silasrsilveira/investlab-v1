import { INVESTMENT_MACRO_CATEGORIES } from "./investment-categories";
import type { CategoryReport, JourneyReport, ReportInput } from "../types/report";
import type { MarketEvent } from "../types/event";
import { createEducationalReference } from "./educationalReferenceEngine";

function statusFromState(state: string): "Ativo" | "Recuperação" | "Default" | "Falência" | "Liquidação" {
  if (state === "RECOVERING") return "Recuperação";
  if (state === "DEFAULTED") return "Default";
  if (state === "BANKRUPT") return "Falência";
  if (state === "LIQUIDATED") return "Liquidação";
  return "Ativo";
}

export function createJourneyReport(input: ReportInput): JourneyReport {
  const {
    state,
    participantName,
    profile,
    investments,
    quizResults = { initialScore: null, finalScore: null },
  } = input;
  const history = state.history;
  const initial = history[0];
  const final = history[history.length - 1];
  const finalPatrimonyCents = final.portfolioValueCents;
  const resultCents = finalPatrimonyCents - state.initialCapitalCents;
  const returnPercent =
    state.initialCapitalCents > 0
      ? (resultCents / state.initialCapitalCents) * 100
      : 0;

  let peakCents = initial.portfolioValueCents;
  let peakPeriodLabel = initial.periodLabel;
  let troughCents = initial.portfolioValueCents;
  let troughPeriodLabel = initial.periodLabel;
  let drawdownPercent = 0;
  for (const snapshot of history) {
    if (snapshot.portfolioValueCents > peakCents) {
      peakCents = snapshot.portfolioValueCents;
      peakPeriodLabel = snapshot.periodLabel;
    }
    const currentDrawdown =
      peakCents > 0
        ? ((snapshot.portfolioValueCents - peakCents) / peakCents) * 100
        : 0;
    if (currentDrawdown < drawdownPercent) {
      drawdownPercent = currentDrawdown;
      troughCents = snapshot.portfolioValueCents;
      troughPeriodLabel = snapshot.periodLabel;
    }
  }

  const categoryReports: CategoryReport[] = INVESTMENT_MACRO_CATEGORIES.map((category) => {
    const initialCents = initial.assets
      .filter((asset) =>
        investments.some(
          (investment) =>
            investment.id === asset.investmentId &&
            investment.macroCategory === category.id,
        ),
      )
      .reduce((total, asset) => total + asset.valueCents, 0);
    const finalAssetValues = final.assets
      .filter((asset) =>
        investments.some(
          (investment) =>
            investment.id === asset.investmentId &&
            investment.macroCategory === category.id,
        ),
      );
    const finalCents = finalAssetValues.reduce(
      (total, asset) => total + asset.valueCents,
      0,
    );
    const contributionsCents = finalAssetValues.reduce(
      (total, asset) => total + asset.additionalContributionsCents,
      0,
    );
    const incomeCents = finalAssetValues.reduce(
      (total, asset) => total + asset.cumulativeIncomeCents,
      0,
    );
    const withdrawalsCents = finalAssetValues.reduce(
      (total, asset) => total + asset.withdrawalsCents,
      0,
    );
    const reinvestedIncomeCents = finalAssetValues.reduce(
      (total, asset) => total + asset.reinvestedIncomeCents,
      0,
    );
    const nonReinvestedIncomeCents =
      Math.max(0, incomeCents - reinvestedIncomeCents);
    const netCostCents = initialCents + contributionsCents - withdrawalsCents;
    const resultCategoryCents =
      finalCents +
      withdrawalsCents +
      nonReinvestedIncomeCents -
      netCostCents;
    return {
      id: category.id,
      name: category.name,
      initialCents,
      contributionsCents,
      finalCents,
      incomeCents,
      resultCents: resultCategoryCents,
      returnPercent:
        netCostCents > 0
          ? ((finalCents +
              withdrawalsCents +
              nonReinvestedIncomeCents -
              netCostCents) /
              netCostCents) *
            100
          : 0,
    };
  });
  categoryReports.push({
    id: "cash",
    name: "Caixa",
    initialCents: initial.cashCents,
    contributionsCents: 0,
    finalCents: final.cashCents,
    incomeCents: 0,
    resultCents: final.cashCents - initial.cashCents,
    returnPercent:
      initial.cashCents > 0
        ? ((final.cashCents - initial.cashCents) / initial.cashCents) * 100
        : 0,
  });

  const investmentReports = investments.map((investment) => {
    const initialAsset = initial.assets.find(
      (asset) => asset.investmentId === investment.id,
    );
    const finalAsset = final.assets.find(
      (asset) => asset.investmentId === investment.id,
    );
    const initialCents = initialAsset?.valueCents ?? 0;
    const finalCents = finalAsset?.valueCents ?? 0;
    const contributionsCents =
      finalAsset?.additionalContributionsCents ?? 0;
    const withdrawalsCents = finalAsset?.withdrawalsCents ?? 0;
    const incomeCents = finalAsset?.cumulativeIncomeCents ?? 0;
    const reinvestedIncomeCents =
      finalAsset?.reinvestedIncomeCents ?? 0;
    const netCostCents =
      initialCents + contributionsCents - withdrawalsCents;
    const nonReinvestedIncomeCents =
      Math.max(0, incomeCents - reinvestedIncomeCents);
    const resultAssetCents =
      finalCents + nonReinvestedIncomeCents - netCostCents;
    return {
      investmentId: investment.id,
      code: investment.code,
      name: investment.name,
      initialCents,
      contributionsCents,
      withdrawalsCents,
      incomeCents,
      reinvestedIncomeCents,
      finalCents,
      resultCents: resultAssetCents,
      returnPercent:
        netCostCents > 0
          ? (resultAssetCents / netCostCents) * 100
          : 0,
      status: statusFromState(finalAsset?.marketState ?? "ACTIVE"),
    };
  });

  const reinvestments = state.decisions ?? [];
  const reinvestedCents = reinvestments.reduce(
    (total, decision) => total + decision.reinvestedCents,
    0,
  );

  const events: JourneyReport["events"] = [];
  for (const snapshot of history.slice(1)) {
    const decision = (state.investorDecisions ?? []).find(
      (item) =>
        item.event?.periodIndex === snapshot.periodIndex ||
        (!item.event && item.periodIndex === snapshot.periodIndex),
    );
    if (!decision?.eventId) continue;
    const previous = history[snapshot.periodIndex - 1] ?? history[0];
    const event: MarketEvent = {
      ...(decision.event ?? {
        id: decision.eventId,
        periodIndex: snapshot.periodIndex,
        periodLabel: snapshot.periodLabel,
        category: "mercado",
        newsCategory: "Mercado",
        economicTone: "neutral",
        title: decision.eventTitle ?? "Evento da jornada",
        description: "Evento registrado durante este período.",
      }),
    };
    const impactPercent =
      previous.portfolioValueCents > 0
        ? ((snapshot.portfolioValueCents -
            previous.portfolioValueCents) /
            previous.portfolioValueCents) *
          100
        : 0;
    events.push({
      periodIndex: snapshot.periodIndex,
      periodLabel: snapshot.periodLabel,
      event,
      beforeCents: previous.portfolioValueCents,
      afterCents: snapshot.portfolioValueCents,
      impactPercent,
    });
  }

  let lowestCashCents = initial.cashCents;
  let highestCashCents = initial.cashCents;
  let lowestVariableExposure = Number.POSITIVE_INFINITY;
  let maxVariableExposure = 0;
  let maxIndividualConcentration = 0;
  let operationsDuringNegative = 0;
  let operationsDuringPositive = 0;
  for (const snapshot of history) {
    lowestCashCents = Math.min(lowestCashCents, snapshot.cashCents);
    highestCashCents = Math.max(highestCashCents, snapshot.cashCents);
    const variableCents = snapshot.assets
      .filter((asset) =>
        investments.some(
          (investment) =>
            investment.id === asset.investmentId &&
            investment.macroCategory === "variableIncome",
        ),
      )
      .reduce((total, asset) => total + asset.valueCents, 0);
    const variablePercent =
      snapshot.portfolioValueCents > 0
        ? (variableCents / snapshot.portfolioValueCents) * 100
        : 0;
    if (!Number.isFinite(lowestVariableExposure)) {
      lowestVariableExposure = variablePercent;
    }
    lowestVariableExposure = Math.min(lowestVariableExposure, variablePercent);
    maxVariableExposure = Math.max(maxVariableExposure, variablePercent);
    for (const asset of snapshot.assets) {
      const concentration =
        snapshot.portfolioValueCents > 0
          ? (asset.valueCents / snapshot.portfolioValueCents) * 100
          : 0;
      maxIndividualConcentration = Math.max(
        maxIndividualConcentration,
        concentration,
      );
    }
  }
  for (const decision of state.investorDecisions ?? []) {
    const snapshot = history.find(
      (item) => item.periodIndex === decision.periodIndex,
    );
    if ((snapshot?.variationPercent ?? 0) < 0) {
      operationsDuringNegative += 1;
    } else {
      operationsDuringPositive += 1;
    }
  }

  const replay = history.map((snapshot, index) => {
    const decision =
      (state.investorDecisions ?? []).find(
        (item) => item.periodIndex === snapshot.periodIndex,
      ) ?? null;
    const reinvestment =
      reinvestments.find(
        (item) => item.periodIndex === snapshot.periodIndex,
      ) ?? null;
    const eventDecision =
      decision?.eventId
        ? {
            id: decision.eventId,
            periodIndex: snapshot.periodIndex,
            periodLabel: snapshot.periodLabel,
            category: "mercado" as const,
            title: decision.eventTitle ?? "Evento da jornada",
            description: "Evento registrado durante este período.",
          }
        : null;
    const initialDistribution =
      snapshot.periodIndex === 0
        ? investments
            .map((investment) => ({
              name: `${investment.code} · ${investment.name}`,
              cents: snapshot.assets.find(
                (asset) => asset.investmentId === investment.id,
              )?.valueCents ?? 0,
            }))
            .filter((item) => item.cents > 0)
        : [];
    return {
      snapshot,
      decision,
      reinvestment,
      nextSnapshot: history[index + 1] ?? null,
      event: eventDecision,
      initialDistribution,
      educationalReference: createEducationalReference({
        snapshot,
        profile,
        event: eventDecision,
        decision,
        reinvestment,
        investments,
        initialCapitalCents: state.initialCapitalCents,
      }),
    };
  });

  const stateHistory = history.flatMap((snapshot) =>
    snapshot.assets.flatMap((asset) => {
      const investment = investments.find(
        (item) => item.id === asset.investmentId,
      );
      if (!investment) return [];
      if (asset.marketState === "ACTIVE") return [];
      return [{
        periodLabel: snapshot.periodLabel,
        investmentId: investment.id,
        code: investment.code,
        name: investment.name,
        status: statusFromState(asset.marketState),
      }];
    }),
  );

  return {
    participantName,
    quiz: {
      ...quizResults,
      learningGainPoints:
        quizResults.initialScore !== null && quizResults.finalScore !== null
          ? quizResults.finalScore - quizResults.initialScore
          : null,
    },
    initialCapitalCents: state.initialCapitalCents,
    finalPatrimonyCents,
    resultCents,
    returnPercent,
    totalIncomeCents: final.cumulativeIncomeCents,
    reinvestedCents,
    cashCents: final.cashCents,
    availableIncomeCents: final.availableIncomeCents,
    drawdown: {
      percent: drawdownPercent,
      peakCents,
      troughCents,
      peakPeriodLabel,
      troughPeriodLabel,
    },
    categories: categoryReports,
    investments: investmentReports,
    events,
    decisions: state.investorDecisions ?? [],
    reinvestments,
    replay,
    buyCount: (state.investorDecisions ?? []).filter((item) => item.type === "BUY").length,
    sellCount: (state.investorDecisions ?? []).filter((item) => item.type === "SELL").length,
    holdCount: (state.investorDecisions ?? []).filter((item) => item.type === "HOLD").length,
    rebalanceCount: (state.investorDecisions ?? []).filter((item) => item.type === "REBALANCE").length,
    reinvestCount: reinvestments.length,
    maxVariableExposurePercent: maxVariableExposure,
    lowestCashCents,
    highestCashCents,
    operationsDuringNegativePeriods: operationsDuringNegative,
    operationsDuringPositivePeriods: operationsDuringPositive,
    maxIndividualConcentrationPercent: maxIndividualConcentration,
    stateHistory,
  };
}
