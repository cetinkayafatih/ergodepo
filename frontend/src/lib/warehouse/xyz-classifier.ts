// ABC-XYZ Double Classification
// ABC: Based on annual demand value (Pareto principle)
// XYZ: Based on demand variability (Coefficient of Variation)

export interface XYZProduct {
  id: string
  sku: string
  name: string
  monthlyDemands: number[] // 12 months of demand data
  unitValue: number
}

export interface XYZResult {
  id: string
  sku: string
  name: string
  annualDemand: number
  annualValue: number
  meanDemand: number
  stdDev: number
  coefficientOfVariation: number
  abcClass: 'A' | 'B' | 'C'
  xyzClass: 'X' | 'Y' | 'Z'
  combinedClass: string // e.g., 'AX', 'BY', 'CZ'
  stockPolicy: string
}

export interface XYZAnalysisResult {
  products: XYZResult[]
  matrixCounts: Record<string, number> // 9 cells: AX, AY, AZ, BX, BY, BZ, CX, CY, CZ
  matrixPolicies: Record<string, string>
}

const STOCK_POLICIES: Record<string, string> = {
  AX: 'Yuksek degerli, stabil talep. JIT (Tam Zamaninda) tedarik, dusuk emniyet stoku, golden zone yerlesim.',
  AY: 'Yuksek degerli, degisken talep. Orta emniyet stoku, talep tahmini odakli, golden zone yerlesim.',
  AZ: 'Yuksek degerli, cok degisken talep. Yuksek emniyet stoku, siparis bazli tedarik, dikkatli izleme.',
  BX: 'Orta degerli, stabil talep. Standart yeniden siparis noktasi, orta emniyet stoku.',
  BY: 'Orta degerli, degisken talep. Dinamik yeniden siparis, artirilmis emniyet stoku.',
  BZ: 'Orta degerli, cok degisken talep. Yuksek emniyet stoku veya siparis bazli tedarik.',
  CX: 'Dusuk degerli, stabil talep. Yuksek hacimli toplu siparis, minimum izleme.',
  CY: 'Dusuk degerli, degisken talep. Periyodik gozden gecirme, standart emniyet stoku.',
  CZ: 'Dusuk degerli, cok degisken talep. Siparis bazli tedarik veya stoktan cikarma degerlendir.',
}

/**
 * Classify products using ABC-XYZ double classification.
 */
export function classifyABCXYZ(
  products: XYZProduct[],
  abcThresholdA: number = 80,
  abcThresholdB: number = 95,
  xyzThresholdX: number = 0.5,
  xyzThresholdY: number = 1.0,
): XYZAnalysisResult {
  if (products.length === 0) {
    return { products: [], matrixCounts: {}, matrixPolicies: STOCK_POLICIES }
  }

  // Calculate annual values and statistics
  const enriched = products.map((p) => {
    const annualDemand = p.monthlyDemands.reduce((a, b) => a + b, 0)
    const annualValue = annualDemand * p.unitValue
    const n = p.monthlyDemands.length
    const meanDemand = n > 0 ? annualDemand / n : 0
    const variance = n > 0
      ? p.monthlyDemands.reduce((sum, d) => sum + (d - meanDemand) ** 2, 0) / n
      : 0
    const stdDev = Math.sqrt(variance)
    const cv = meanDemand > 0 ? stdDev / meanDemand : 0

    return { ...p, annualDemand, annualValue, meanDemand, stdDev, coefficientOfVariation: cv }
  })

  // ABC Classification (by annual value, descending)
  const totalValue = enriched.reduce((sum, p) => sum + p.annualValue, 0)
  const sortedByValue = [...enriched].sort((a, b) => b.annualValue - a.annualValue)

  let cumPercent = 0
  const abcClasses = new Map<string, 'A' | 'B' | 'C'>()
  for (const p of sortedByValue) {
    cumPercent += totalValue > 0 ? (p.annualValue / totalValue) * 100 : 0
    if (cumPercent <= abcThresholdA) {
      abcClasses.set(p.id, 'A')
    } else if (cumPercent <= abcThresholdB) {
      abcClasses.set(p.id, 'B')
    } else {
      abcClasses.set(p.id, 'C')
    }
  }

  // XYZ Classification (by CV)
  const results: XYZResult[] = enriched.map((p) => {
    const abcClass = abcClasses.get(p.id) || 'C'
    let xyzClass: 'X' | 'Y' | 'Z'
    if (p.coefficientOfVariation < xyzThresholdX) {
      xyzClass = 'X'
    } else if (p.coefficientOfVariation < xyzThresholdY) {
      xyzClass = 'Y'
    } else {
      xyzClass = 'Z'
    }
    const combinedClass = `${abcClass}${xyzClass}`

    return {
      id: p.id,
      sku: p.sku,
      name: p.name,
      annualDemand: p.annualDemand,
      annualValue: Math.round(p.annualValue * 100) / 100,
      meanDemand: Math.round(p.meanDemand * 100) / 100,
      stdDev: Math.round(p.stdDev * 100) / 100,
      coefficientOfVariation: Math.round(p.coefficientOfVariation * 1000) / 1000,
      abcClass,
      xyzClass,
      combinedClass,
      stockPolicy: STOCK_POLICIES[combinedClass] || '',
    }
  })

  // Matrix counts
  const matrixCounts: Record<string, number> = {}
  for (const cls of ['AX', 'AY', 'AZ', 'BX', 'BY', 'BZ', 'CX', 'CY', 'CZ']) {
    matrixCounts[cls] = results.filter((r) => r.combinedClass === cls).length
  }

  return {
    products: results,
    matrixCounts,
    matrixPolicies: STOCK_POLICIES,
  }
}
