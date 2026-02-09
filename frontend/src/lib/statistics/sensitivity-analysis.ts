// Sensitivity Analysis - Tornado Diagram Data Generator
// Shows how each parameter affects the final score when varied by +/- a percentage.

export interface SensitivityParam {
  name: string
  baseValue: number
  minValue: number
  maxValue: number
}

export interface SensitivityResult {
  paramName: string
  baseScore: number
  lowScore: number
  highScore: number
  lowValue: number
  highValue: number
  swing: number // |highScore - lowScore|
}

/**
 * Run sensitivity analysis on a calculator function.
 * For each parameter, vary it by +/- variationPercent while keeping others at base.
 *
 * @param params - Array of parameter definitions with base values
 * @param calculateFn - Function that takes an array of values (same order as params) and returns a score
 * @param variationPercent - Variation percentage (default 20%)
 * @returns Sorted array of sensitivity results (highest swing first)
 */
export function runSensitivityAnalysis(
  params: SensitivityParam[],
  calculateFn: (values: number[]) => number,
  variationPercent: number = 20,
): SensitivityResult[] {
  const baseValues = params.map((p) => p.baseValue)
  const baseScore = calculateFn(baseValues)
  const fraction = variationPercent / 100

  const results: SensitivityResult[] = params.map((param, i) => {
    const lowValue = Math.max(param.minValue, param.baseValue * (1 - fraction))
    const highValue = Math.min(param.maxValue, param.baseValue * (1 + fraction))

    const lowValues = [...baseValues]
    lowValues[i] = lowValue
    const lowScore = calculateFn(lowValues)

    const highValues = [...baseValues]
    highValues[i] = highValue
    const highScore = calculateFn(highValues)

    return {
      paramName: param.name,
      baseScore,
      lowScore,
      highScore,
      lowValue,
      highValue,
      swing: Math.abs(highScore - lowScore),
    }
  })

  // Sort by swing descending (most influential parameter first)
  return results.sort((a, b) => b.swing - a.swing)
}
