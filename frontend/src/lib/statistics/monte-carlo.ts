// Monte Carlo Simulation Engine
// Assigns normal distributions to uncertain parameters and runs N iterations
// to produce probability distributions with confidence intervals.

export interface MCParam {
  name: string
  mean: number
  stdDev: number
  min: number
  max: number
}

export interface MCResult {
  iterations: number
  scores: number[]
  mean: number
  median: number
  stdDev: number
  ci95Low: number
  ci95High: number
  percentiles: Record<string, number>
  riskDistribution: Record<string, number>
}

/**
 * Box-Muller transform for generating normally distributed random numbers.
 */
function normalRandom(mean: number, stdDev: number): number {
  const u1 = Math.random()
  const u2 = Math.random()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * stdDev
}

/**
 * Run Monte Carlo simulation.
 *
 * @param params - Array of uncertain parameters with distributions
 * @param calculateFn - Function that takes an array of sampled values and returns a score
 * @param iterations - Number of simulation iterations (default 1000)
 * @param riskThresholds - Optional thresholds for risk category distribution
 * @returns Simulation results with statistics
 */
export function runMonteCarlo(
  params: MCParam[],
  calculateFn: (values: number[]) => number,
  iterations: number = 1000,
  riskThresholds?: Array<{ label: string; maxValue: number }>,
): MCResult {
  const scores: number[] = []

  for (let i = 0; i < iterations; i++) {
    const sampledValues = params.map((p) => {
      let val = normalRandom(p.mean, p.stdDev)
      // Clamp to min/max
      val = Math.max(p.min, Math.min(p.max, val))
      return val
    })
    scores.push(calculateFn(sampledValues))
  }

  // Sort for percentile calculations
  const sorted = [...scores].sort((a, b) => a - b)
  const n = sorted.length

  const mean = scores.reduce((a, b) => a + b, 0) / n
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)]
  const variance = scores.reduce((sum, s) => sum + (s - mean) ** 2, 0) / n
  const stdDev = Math.sqrt(variance)

  const ci95Low = sorted[Math.floor(n * 0.025)]
  const ci95High = sorted[Math.floor(n * 0.975)]

  const percentiles: Record<string, number> = {
    'p5': sorted[Math.floor(n * 0.05)],
    'p25': sorted[Math.floor(n * 0.25)],
    'p50': median,
    'p75': sorted[Math.floor(n * 0.75)],
    'p95': sorted[Math.floor(n * 0.95)],
  }

  // Risk distribution
  const riskDistribution: Record<string, number> = {}
  if (riskThresholds) {
    const sortedThresholds = [...riskThresholds].sort((a, b) => a.maxValue - b.maxValue)
    for (const t of sortedThresholds) {
      riskDistribution[t.label] = 0
    }
    for (const score of scores) {
      for (const t of sortedThresholds) {
        if (score <= t.maxValue) {
          riskDistribution[t.label]++
          break
        }
      }
      // If above all thresholds, add to last category
      if (score > sortedThresholds[sortedThresholds.length - 1].maxValue) {
        const lastLabel = sortedThresholds[sortedThresholds.length - 1].label
        riskDistribution[lastLabel]++
      }
    }
    // Convert to percentages
    for (const key of Object.keys(riskDistribution)) {
      riskDistribution[key] = Math.round((riskDistribution[key] / n) * 100)
    }
  }

  return {
    iterations,
    scores,
    mean: Math.round(mean * 100) / 100,
    median: Math.round(median * 100) / 100,
    stdDev: Math.round(stdDev * 100) / 100,
    ci95Low: Math.round(ci95Low * 100) / 100,
    ci95High: Math.round(ci95High * 100) / 100,
    percentiles,
    riskDistribution,
  }
}
