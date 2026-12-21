export const DEFAULT_WEIGHTS = {
  flooding: 3,
  powerCuts: 3,
  nightSafety: 3,
  air: 3,
  noise: 3,
  traffic: 3,
  emergencyAccess: 3,
};

/**
 * Calculates a 0-100 weighted average of the 7 risk factors (higher = riskier).
 * Falls back to an equal-weight average if all sliders are set to 0.
 */
export function calculateWeightedRisk(risks, weights, factors) {
  let weightedSum = 0;
  let totalWeight = 0;

  factors.forEach(({ key }) => {
    const score = risks[key] ?? 0;
    const weight = weights[key] ?? 0;
    weightedSum += score * weight;
    totalWeight += weight;
  });

  if (totalWeight === 0) {
    const equalSum = factors.reduce(
      (sum, { key }) => sum + (risks[key] ?? 0),
      0
    );
    return {
      score: Math.round(equalSum / factors.length),
      usedFallback: true,
    };
  }

  return {
    score: Math.round(weightedSum / totalWeight),
    usedFallback: false,
  };
}

export function getRiskBand(score) {
  if (score <= 35) return { label: 'Lower risk', tone: 'is-ok' };
  if (score <= 60) return { label: 'Moderate risk', tone: 'is-mid' };
  return { label: 'Higher risk', tone: 'is-warn' };
}
