// Statistical Process Control (SPC) Charts
// X-bar chart with Upper/Lower Control Limits (UCL/LCL = mean +/- 3*sigma)

export interface SPCDataPoint {
  label: string
  value: number
}

export interface SPCResult {
  data: SPCDataPoint[]
  mean: number
  ucl: number // Upper Control Limit (mean + 3*sigma)
  lcl: number // Lower Control Limit (mean - 3*sigma)
  uwl: number // Upper Warning Limit (mean + 2*sigma)
  lwl: number // Lower Warning Limit (mean - 2*sigma)
  sigma: number
  outOfControl: SPCViolation[]
  isInControl: boolean
}

export interface SPCViolation {
  index: number
  label: string
  value: number
  rule: string
  description: string
}

/**
 * Calculate SPC control chart data.
 *
 * @param data - Array of data points with labels and values
 * @returns SPC chart data with control limits and violations
 */
export function calculateSPC(data: SPCDataPoint[]): SPCResult {
  if (data.length < 2) {
    return {
      data,
      mean: data.length === 1 ? data[0].value : 0,
      ucl: 0,
      lcl: 0,
      uwl: 0,
      lwl: 0,
      sigma: 0,
      outOfControl: [],
      isInControl: true,
    }
  }

  const values = data.map((d) => d.value)
  const n = values.length
  const mean = values.reduce((a, b) => a + b, 0) / n
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (n - 1)
  const sigma = Math.sqrt(variance)

  const ucl = mean + 3 * sigma
  const lcl = mean - 3 * sigma
  const uwl = mean + 2 * sigma
  const lwl = mean - 2 * sigma

  const violations: SPCViolation[] = []

  // Rule 1: Point beyond 3-sigma
  for (let i = 0; i < n; i++) {
    if (values[i] > ucl || values[i] < lcl) {
      violations.push({
        index: i,
        label: data[i].label,
        value: values[i],
        rule: 'Kural 1',
        description: `Nokta kontrol sinirlarinin disinda (${values[i] > ucl ? 'UCL uzerinde' : 'LCL altinda'})`,
      })
    }
  }

  // Rule 2: 7 consecutive points on same side of center
  for (let i = 0; i <= n - 7; i++) {
    const segment = values.slice(i, i + 7)
    const allAbove = segment.every((v) => v > mean)
    const allBelow = segment.every((v) => v < mean)
    if (allAbove || allBelow) {
      violations.push({
        index: i + 6,
        label: data[i + 6].label,
        value: values[i + 6],
        rule: 'Kural 2',
        description: `7 ardisik nokta ortalamanin ${allAbove ? 'uzerinde' : 'altinda'} (kayma/shift)`,
      })
      break // Only report once
    }
  }

  // Rule 3: 6 consecutive increasing or decreasing points (trend)
  for (let i = 0; i <= n - 6; i++) {
    let increasing = true
    let decreasing = true
    for (let j = i + 1; j < i + 6; j++) {
      if (values[j] <= values[j - 1]) increasing = false
      if (values[j] >= values[j - 1]) decreasing = false
    }
    if (increasing || decreasing) {
      violations.push({
        index: i + 5,
        label: data[i + 5].label,
        value: values[i + 5],
        rule: 'Kural 3',
        description: `6 ardisik ${increasing ? 'artan' : 'azalan'} nokta (trend)`,
      })
      break
    }
  }

  return {
    data,
    mean: Math.round(mean * 100) / 100,
    ucl: Math.round(ucl * 100) / 100,
    lcl: Math.round(lcl * 100) / 100,
    uwl: Math.round(uwl * 100) / 100,
    lwl: Math.round(lwl * 100) / 100,
    sigma: Math.round(sigma * 100) / 100,
    outOfControl: violations,
    isInControl: violations.length === 0,
  }
}
