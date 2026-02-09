// Cohen's Kappa - Inter-rater Agreement
// Based on: Cohen, J. (1960). A coefficient of agreement for nominal scales.
// Educational and Psychological Measurement, 20(1), 37-46.

export interface KappaResult {
  kappa: number
  observedAgreement: number // Po
  expectedAgreement: number // Pe
  interpretation: string
  interpretationKey: string
  confusionMatrix: number[][]
  categories: string[]
}

/**
 * Calculate Cohen's Kappa for two raters.
 * @param rater1 - Array of category labels from rater 1
 * @param rater2 - Array of category labels from rater 2
 * @returns Kappa statistic and interpretation
 */
export function calculateCohensKappa(
  rater1: string[],
  rater2: string[]
): KappaResult {
  if (rater1.length !== rater2.length || rater1.length === 0) {
    return {
      kappa: 0,
      observedAgreement: 0,
      expectedAgreement: 0,
      interpretation: 'Yetersiz veri',
      interpretationKey: 'insufficient',
      confusionMatrix: [],
      categories: [],
    }
  }

  const n = rater1.length
  const categories = Array.from(new Set([...rater1, ...rater2])).sort()
  const k = categories.length

  // Build confusion matrix
  const matrix: number[][] = Array.from({ length: k }, () => Array(k).fill(0))
  const catIndex = new Map(categories.map((c, i) => [c, i]))

  for (let i = 0; i < n; i++) {
    const r1 = catIndex.get(rater1[i])!
    const r2 = catIndex.get(rater2[i])!
    matrix[r1][r2]++
  }

  // Observed agreement (Po)
  let agree = 0
  for (let i = 0; i < k; i++) {
    agree += matrix[i][i]
  }
  const po = agree / n

  // Expected agreement (Pe)
  let pe = 0
  for (let i = 0; i < k; i++) {
    let rowSum = 0
    let colSum = 0
    for (let j = 0; j < k; j++) {
      rowSum += matrix[i][j]
      colSum += matrix[j][i]
    }
    pe += (rowSum / n) * (colSum / n)
  }

  // Kappa
  const kappa = pe === 1 ? 1 : Math.round(((po - pe) / (1 - pe)) * 1000) / 1000

  let interpretation: string
  let interpretationKey: string

  if (kappa < 0) {
    interpretation = 'Uyum beklenenin altinda (rastlantisaldan kotu)'
    interpretationKey = 'poor'
  } else if (kappa <= 0.20) {
    interpretation = 'Zayif uyum'
    interpretationKey = 'slight'
  } else if (kappa <= 0.40) {
    interpretation = 'Orta uyum'
    interpretationKey = 'fair'
  } else if (kappa <= 0.60) {
    interpretation = 'Iyi uyum'
    interpretationKey = 'moderate'
  } else if (kappa <= 0.80) {
    interpretation = 'Cok iyi uyum'
    interpretationKey = 'substantial'
  } else {
    interpretation = 'Mukemmel uyum'
    interpretationKey = 'almost_perfect'
  }

  return {
    kappa,
    observedAgreement: Math.round(po * 1000) / 1000,
    expectedAgreement: Math.round(pe * 1000) / 1000,
    interpretation,
    interpretationKey,
    confusionMatrix: matrix,
    categories,
  }
}
