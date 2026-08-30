// ipoMath.js
// Every "smart" number on the site (allotment chance, KPI health, the
// listing-gain prediction, the apply/avoid verdict) is computed here as
// plain, documented, testable functions - not an opaque ML model.
//
// This is a deliberate choice: there's no real historical IPO dataset
// available to train a model on, and a formula you can explain and
// defend beats an API call you can't. Say this plainly in interviews -
// "I built an explainable rule-based scoring system, not a trained
// model" is a legitimate, honest answer and a genuinely reasonable
// engineering choice given the constraint.

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeTo100(value, min, max) {
  return clamp(((value - min) / (max - min)) * 100, 0, 100);
}

// ---- 1. Allotment chance (retail category) ----
// Mirrors the real-world SEBI retail lottery approximation: if a category
// is oversubscribed X times, each applicant's rough chance of winning at
// least one lot is 1/X. E.g. 21.38x subscription -> ~4.68% chance, which
// matches the reference screenshot this feature was modeled on.
function calculateAllotmentChance(subscriptionMultiple) {
  if (!subscriptionMultiple || subscriptionMultiple <= 0) {
    return { chancePercent: 0, competingInvestors: 0 };
  }
  if (subscriptionMultiple <= 1) {
    return { chancePercent: 100, competingInvestors: 1 }; // not oversubscribed
  }
  return {
    chancePercent: Math.round((100 / subscriptionMultiple) * 100) / 100,
    competingInvestors: Math.round(subscriptionMultiple),
  };
}

// ---- 2. KPI Health score (out of 10) ----
// Admin rates 5 sub-factors 1-10 each; this is their average. Deliberately
// simple - a weighted version would need historical data to justify the
// weights, which isn't available here.
const KPI_FACTORS = ["financials", "valuation", "promoterReputation", "industryOutlook", "anchorInvestors"];

function calculateKPIHealth(subScores) {
  const values = KPI_FACTORS.map((f) => Number(subScores?.[f]) || 0);
  const average = values.reduce((a, b) => a + b, 0) / KPI_FACTORS.length;
  return Math.round(average * 10) / 10;
}

// ---- 3. Retail issue size ----
function calculateRetailIssueSize(totalIssueSizeCr, retailQuotaPercent) {
  return Math.round(totalIssueSizeCr * (retailQuotaPercent / 100) * 100) / 100;
}

// ---- 4. "AI Prediction" of listing gain ----
// Starts from the current GMP (the market's own best guess) and nudges it
// up or down by a bounded amount depending on whether subscription demand
// and fundamentals are above or below a neutral midpoint:
//   - subscription demand can shift the prediction by up to +/-10 points
//   - KPI health can shift it by up to +/-6 points
// These bounds are reasonable starting values, not empirically fitted to
// real listing-day outcomes - a real version would backtest against
// historical data before trusting the exact numbers.
function predictListingGain({ gmpPercent = 0, subscriptionMultiple = 0, kpiHealth = 0 }) {
  const subscriptionScore = normalizeTo100(Math.min(subscriptionMultiple, 50), 0, 50);
  const kpiScore = normalizeTo100(kpiHealth, 0, 10);

  const subscriptionAdjustment = ((subscriptionScore - 50) / 50) * 10; // -10 to +10
  const kpiAdjustment = ((kpiScore - 50) / 50) * 6; // -6 to +6

  const predictedGainPercent = Math.round((gmpPercent + subscriptionAdjustment + kpiAdjustment) * 10) / 10;

  let confidence = "Low";
  if (subscriptionMultiple >= 20 && kpiHealth >= 6) confidence = "High";
  else if (subscriptionMultiple >= 5 && kpiHealth >= 4) confidence = "Medium";

  return { predictedGainPercent, confidence };
}

// ---- 5. Final verdict: Apply / Neutral / Avoid ----
// Combines the same three signals into one 0-100 "conviction score":
//   40% current GMP, 35% subscription demand, 25% KPI health
// then maps the score to a verdict with plain-language reasoning.
function computeVerdict({ gmpPercent = 0, subscriptionMultiple = 0, kpiHealth = 0 }) {
  const gmpComponent = normalizeTo100(gmpPercent, -20, 100) * 0.4;
  const subscriptionComponent = normalizeTo100(subscriptionMultiple, 0, 50) * 0.35;
  const kpiComponent = normalizeTo100(kpiHealth, 0, 10) * 0.25;

  const convictionScore = Math.round(gmpComponent + subscriptionComponent + kpiComponent);

  let verdict = "Avoid";
  if (convictionScore >= 65) verdict = "Apply";
  else if (convictionScore >= 40) verdict = "Neutral";

  const reasons = [];
  reasons.push(
    gmpPercent >= 20
      ? `Strong grey market premium of +${gmpPercent}% signals healthy listing-day demand.`
      : gmpPercent >= 0
      ? `Modest grey market premium of +${gmpPercent}% suggests limited listing-day upside.`
      : `Negative grey market premium of ${gmpPercent}% is a warning sign.`
  );
  reasons.push(
    subscriptionMultiple >= 20
      ? `Very high subscription demand (${subscriptionMultiple}x) reflects strong investor confidence.`
      : subscriptionMultiple >= 3
      ? `Moderate subscription demand (${subscriptionMultiple}x).`
      : `Weak subscription demand (${subscriptionMultiple}x) — allotment is likely but sentiment is soft.`
  );
  reasons.push(
    kpiHealth >= 7
      ? `Strong fundamentals (KPI health ${kpiHealth}/10).`
      : kpiHealth >= 5
      ? `Average fundamentals (KPI health ${kpiHealth}/10).`
      : `Weak fundamentals (KPI health ${kpiHealth}/10) — worth reading the risk factors closely.`
  );

  return { verdict, convictionScore, reasons };
}

module.exports = {
  calculateAllotmentChance,
  calculateKPIHealth,
  calculateRetailIssueSize,
  predictListingGain,
  computeVerdict,
};
