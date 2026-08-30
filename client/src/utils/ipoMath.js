// ipoMath.js (client copy)
// Same logic as server/utils/ipoMath.js, kept here as a small, deliberate
// duplication rather than a shared package - the functions are tiny and
// this avoids setting up a monorepo/shared-library build step for a
// handful of pure functions. See the server copy for full comments on
// why each formula is designed the way it is.

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeTo100(value, min, max) {
  return clamp(((value - min) / (max - min)) * 100, 0, 100);
}

export function calculateAllotmentChance(subscriptionMultiple) {
  if (!subscriptionMultiple || subscriptionMultiple <= 0) {
    return { chancePercent: 0, competingInvestors: 0 };
  }
  if (subscriptionMultiple <= 1) {
    return { chancePercent: 100, competingInvestors: 1 };
  }
  return {
    chancePercent: Math.round((100 / subscriptionMultiple) * 100) / 100,
    competingInvestors: Math.round(subscriptionMultiple),
  };
}

const KPI_FACTORS = ["financials", "valuation", "promoterReputation", "industryOutlook", "anchorInvestors"];

export function calculateKPIHealth(subScores) {
  const values = KPI_FACTORS.map((f) => Number(subScores?.[f]) || 0);
  const average = values.reduce((a, b) => a + b, 0) / KPI_FACTORS.length;
  return Math.round(average * 10) / 10;
}

export function calculateRetailIssueSize(totalIssueSizeCr, retailQuotaPercent) {
  return Math.round(totalIssueSizeCr * (retailQuotaPercent / 100) * 100) / 100;
}

export function predictListingGain({ gmpPercent = 0, subscriptionMultiple = 0, kpiHealth = 0 }) {
  const subscriptionScore = normalizeTo100(Math.min(subscriptionMultiple, 50), 0, 50);
  const kpiScore = normalizeTo100(kpiHealth, 0, 10);

  const subscriptionAdjustment = ((subscriptionScore - 50) / 50) * 10;
  const kpiAdjustment = ((kpiScore - 50) / 50) * 6;

  const predictedGainPercent = Math.round((gmpPercent + subscriptionAdjustment + kpiAdjustment) * 10) / 10;

  let confidence = "Low";
  if (subscriptionMultiple >= 20 && kpiHealth >= 6) confidence = "High";
  else if (subscriptionMultiple >= 5 && kpiHealth >= 4) confidence = "Medium";

  return { predictedGainPercent, confidence };
}

export function computeVerdict({ gmpPercent = 0, subscriptionMultiple = 0, kpiHealth = 0 }) {
  const gmpComponent = normalizeTo100(gmpPercent, -20, 100) * 0.4;
  const subscriptionComponent = normalizeTo100(subscriptionMultiple, 0, 50) * 0.35;
  const kpiComponent = normalizeTo100(kpiHealth, 0, 10) * 0.25;

  const convictionScore = Math.round(gmpComponent + subscriptionComponent + kpiComponent);

  let verdict = "Avoid";
  if (convictionScore >= 65) verdict = "Apply";
  else if (convictionScore >= 40) verdict = "Neutral";

  return { verdict, convictionScore };
}
