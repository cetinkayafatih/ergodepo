// NIOSH Lifting Equation Calculator
// Based on: Waters, T.R. et al. (1993). Ergonomics, 36(7), 749-776.

const LC = 23 // Load Constant in kg

// Frequency Multiplier (FM) table
// Keys are lifts/min, values are [short, moderate, long] duration
const FM_TABLE: Record<number, [number, number, number]> = {
  0.2: [1.00, 0.95, 0.85],
  0.5: [0.97, 0.92, 0.81],
  1:   [0.94, 0.88, 0.75],
  2:   [0.91, 0.84, 0.65],
  3:   [0.88, 0.79, 0.55],
  4:   [0.84, 0.72, 0.45],
  5:   [0.80, 0.60, 0.35],
  6:   [0.75, 0.50, 0.27],
  7:   [0.70, 0.42, 0.22],
  8:   [0.60, 0.35, 0.18],
  9:   [0.52, 0.30, 0.00],
  10:  [0.45, 0.26, 0.00],
  11:  [0.41, 0.00, 0.00],
  12:  [0.37, 0.00, 0.00],
  13:  [0.00, 0.00, 0.00],
  14:  [0.00, 0.00, 0.00],
  15:  [0.00, 0.00, 0.00],
}

const FM_FREQUENCIES = Object.keys(FM_TABLE).map(Number).sort((a, b) => a - b)

export type CouplingQuality = 'good' | 'fair' | 'poor'
export type LiftDuration = 'short' | 'moderate' | 'long'

// Single-point NIOSH parameters (used for both origin and destination)
export interface NIOSHPointParams {
  horizontalDistance: number // H: horizontal distance in cm (25-63)
  verticalHeight: number    // V: vertical height in cm (0-175)
  asymmetryAngle: number   // A: asymmetry angle in degrees (0-135)
}

export interface NIOSHInput {
  loadWeight: number       // Actual load weight in kg
  // Origin (kaldirma noktasi) parameters
  origin: NIOSHPointParams
  // Destination (birakma noktasi) parameters
  destination: NIOSHPointParams
  // Shared parameters
  frequency: number        // F: lifts per minute
  duration: LiftDuration   // Duration category
  couplingQuality: CouplingQuality // Coupling quality
}

// Legacy single-point input for backward compatibility
export interface NIOSHSingleInput {
  loadWeight: number
  horizontalDistance: number
  verticalHeight: number
  travelDistance: number
  asymmetryAngle: number
  frequency: number
  duration: LiftDuration
  couplingQuality: CouplingQuality
}

export interface NIOSHPointResult {
  HM: number
  VM: number
  DM: number
  AM: number
  FM: number
  CM: number
  RWL: number
  LI: number
  multiplierDetails: {
    name: string
    value: number
    formula: string
    warning: boolean
  }[]
}

export interface NIOSHResult {
  origin: NIOSHPointResult
  destination: NIOSHPointResult
  controllingRWL: number
  controllingLI: number
  controllingPoint: 'origin' | 'destination'
  riskLevel: string
  riskLevelKey: string
  recommendation: string
}

// Composite Lifting Index types (Waters et al. 1993)
export interface NIOSHTask {
  id: string
  taskName: string
  input: NIOSHInput
}

export interface CLIResult {
  tasks: {
    taskId: string
    taskName: string
    STLI: number  // Single-Task LI
    FILI: number  // Frequency-Independent LI
    result: NIOSHResult
  }[]
  CLI: number  // Composite Lifting Index
  riskLevel: string
  riskLevelKey: string
  recommendation: string
}

function getClosestFrequency(freq: number): number {
  let closest = FM_FREQUENCIES[0]
  let minDiff = Math.abs(freq - closest)
  for (const f of FM_FREQUENCIES) {
    const diff = Math.abs(freq - f)
    if (diff < minDiff) {
      minDiff = diff
      closest = f
    }
  }
  return closest
}

function calculatePointRWL(
  point: NIOSHPointParams,
  travelDistance: number,
  frequency: number,
  duration: LiftDuration,
  couplingQuality: CouplingQuality,
): NIOSHPointResult {
  // Horizontal Multiplier: HM = 25/H
  const H = Math.max(25, Math.min(63, point.horizontalDistance))
  const HM = Math.min(1.0, 25 / H)

  // Vertical Multiplier: VM = 1 - 0.003 * |V - 75|
  const V = Math.max(0, Math.min(175, point.verticalHeight))
  const VM = Math.max(0, 1 - 0.003 * Math.abs(V - 75))

  // Distance Multiplier: DM = 0.82 + 4.5/D
  const D = Math.max(25, Math.min(175, travelDistance))
  const DM = Math.min(1.0, 0.82 + 4.5 / D)

  // Asymmetry Multiplier: AM = 1 - 0.0032 * A
  const A = Math.max(0, Math.min(135, point.asymmetryAngle))
  const AM = Math.max(0, 1 - 0.0032 * A)

  // Frequency Multiplier: from table
  const closestFreq = getClosestFrequency(frequency)
  const durationIndex = duration === 'short' ? 0 : duration === 'moderate' ? 1 : 2
  const FM = FM_TABLE[closestFreq][durationIndex]

  // Coupling Multiplier (Waters et al. 1993 Table)
  // | Coupling | V < 75cm | V >= 75cm |
  // |----------|----------|-----------|
  // | Good     | 1.00     | 1.00      |
  // | Fair     | 0.95     | 1.00      |
  // | Poor     | 0.90     | 0.90      |
  let CM: number
  if (couplingQuality === 'good') {
    CM = 1.00
  } else if (couplingQuality === 'fair') {
    CM = V < 75 ? 0.95 : 1.00
  } else {
    CM = 0.90
  }

  // Recommended Weight Limit
  const RWL = LC * HM * VM * DM * AM * FM * CM
  const roundedRWL = Math.round(RWL * 100) / 100

  const multiplierDetails = [
    { name: 'Yatay Carpan (HM)', value: HM, formula: `25 / ${H} = ${HM.toFixed(3)}`, warning: HM < 0.6 },
    { name: 'Dikey Carpan (VM)', value: VM, formula: `1 - 0.003 × |${V} - 75| = ${VM.toFixed(3)}`, warning: VM < 0.7 },
    { name: 'Mesafe Carpan (DM)', value: DM, formula: `0.82 + 4.5 / ${D} = ${DM.toFixed(3)}`, warning: DM < 0.8 },
    { name: 'Asimetri Carpan (AM)', value: AM, formula: `1 - 0.0032 × ${A} = ${AM.toFixed(3)}`, warning: AM < 0.7 },
    { name: 'Frekans Carpan (FM)', value: FM, formula: `Tablo: ${closestFreq}/dk, ${duration} = ${FM.toFixed(3)}`, warning: FM < 0.5 },
    { name: 'Kavrama Carpan (CM)', value: CM, formula: `${couplingQuality}, V=${V}cm = ${CM.toFixed(3)}`, warning: CM < 0.95 },
  ]

  return {
    HM: Math.round(HM * 1000) / 1000,
    VM: Math.round(VM * 1000) / 1000,
    DM: Math.round(DM * 1000) / 1000,
    AM: Math.round(AM * 1000) / 1000,
    FM,
    CM,
    RWL: roundedRWL,
    LI: 0, // Will be calculated by caller
    multiplierDetails,
  }
}

export function calculateNIOSH(input: NIOSHInput): NIOSHResult {
  const travelDistance = Math.max(25, Math.abs(input.origin.verticalHeight - input.destination.verticalHeight))

  // Calculate for origin
  const originResult = calculatePointRWL(
    input.origin, travelDistance, input.frequency, input.duration, input.couplingQuality
  )
  originResult.LI = originResult.RWL > 0
    ? Math.round((input.loadWeight / originResult.RWL) * 100) / 100
    : Infinity

  // Calculate for destination
  const destResult = calculatePointRWL(
    input.destination, travelDistance, input.frequency, input.duration, input.couplingQuality
  )
  destResult.LI = destResult.RWL > 0
    ? Math.round((input.loadWeight / destResult.RWL) * 100) / 100
    : Infinity

  // Controlling condition = higher LI (lower RWL)
  const controllingPoint = originResult.LI >= destResult.LI ? 'origin' : 'destination'
  const controllingRWL = controllingPoint === 'origin' ? originResult.RWL : destResult.RWL
  const controllingLI = controllingPoint === 'origin' ? originResult.LI : destResult.LI

  // Risk level based on controlling LI
  let riskLevel: string
  let riskLevelKey: string
  let recommendation: string

  if (controllingLI <= 1.0) {
    riskLevel = 'Kabul Edilebilir'
    riskLevelKey = 'low'
    recommendation = 'Kaldirma gorevi calisanlarin cogunlugu icin guvenlidir.'
  } else if (controllingLI <= 2.0) {
    riskLevel = 'Artmis Risk'
    riskLevelKey = 'medium'
    recommendation = 'Bazi calisanlar icin risk vardir. Is tasarimi gozden gecirilmelidir.'
  } else if (controllingLI <= 3.0) {
    riskLevel = 'Yuksek Risk'
    riskLevelKey = 'high'
    recommendation = 'Bircok calisan icin risk vardir. Is yeniden tasarlanmalidir.'
  } else {
    riskLevel = 'Cok Yuksek Risk'
    riskLevelKey = 'very_high'
    recommendation = 'Kaldirma gorevi kabul edilemez. Acil is yeniden tasarimi gereklidir.'
  }

  return {
    origin: originResult,
    destination: destResult,
    controllingRWL,
    controllingLI,
    controllingPoint,
    riskLevel,
    riskLevelKey,
    recommendation,
  }
}

// Legacy single-input calculator (for backward compatibility)
export function calculateNIOSHSingle(input: NIOSHSingleInput): NIOSHResult {
  return calculateNIOSH({
    loadWeight: input.loadWeight,
    origin: {
      horizontalDistance: input.horizontalDistance,
      verticalHeight: input.verticalHeight,
      asymmetryAngle: input.asymmetryAngle,
    },
    destination: {
      horizontalDistance: input.horizontalDistance,
      verticalHeight: input.verticalHeight + input.travelDistance,
      asymmetryAngle: input.asymmetryAngle,
    },
    frequency: input.frequency,
    duration: input.duration,
    couplingQuality: input.couplingQuality,
  })
}

// Composite Lifting Index (CLI) - Waters et al. (1993)
// CLI = max(STLI_i) + sum( STLI_j - FILI_j ) for j != i_max
// STLI = Single-Task Lifting Index (frequency multiplier for that task alone)
// FILI = Frequency-Independent Lifting Index (frequency multiplier for cumulative frequency)
export function calculateCompositeLI(tasks: NIOSHTask[]): CLIResult {
  if (tasks.length === 0) {
    return {
      tasks: [],
      CLI: 0,
      riskLevel: 'Kabul Edilebilir',
      riskLevelKey: 'low',
      recommendation: 'Gorev tanimlanmamis.',
    }
  }

  if (tasks.length === 1) {
    const result = calculateNIOSH(tasks[0].input)
    return {
      tasks: [{
        taskId: tasks[0].id,
        taskName: tasks[0].taskName,
        STLI: result.controllingLI,
        FILI: result.controllingLI,
        result,
      }],
      CLI: result.controllingLI,
      riskLevel: result.riskLevel,
      riskLevelKey: result.riskLevelKey,
      recommendation: result.recommendation,
    }
  }

  // Calculate cumulative frequency (sum of all task frequencies)
  const totalFrequency = tasks.reduce((sum, t) => sum + t.input.frequency, 0)

  // For each task, calculate:
  // 1. STLI: LI with its own frequency
  // 2. FILI: LI with frequency multiplier recalculated using cumulative frequency
  const taskResults = tasks.map((task) => {
    // STLI - normal calculation
    const stResult = calculateNIOSH(task.input)
    const STLI = stResult.controllingLI

    // FILI - recalculate with cumulative frequency
    const fiInput: NIOSHInput = {
      ...task.input,
      frequency: totalFrequency,
    }
    const fiResult = calculateNIOSH(fiInput)
    const FILI = fiResult.controllingLI

    return {
      taskId: task.id,
      taskName: task.taskName,
      STLI,
      FILI,
      result: stResult,
    }
  })

  // Sort by STLI descending to find max
  const sorted = [...taskResults].sort((a, b) => b.STLI - a.STLI)

  // CLI = max(STLI) + sum(STLI_j - FILI_j) for j != index of max
  const maxSTLI = sorted[0].STLI
  let cliIncrement = 0
  for (let i = 1; i < sorted.length; i++) {
    cliIncrement += Math.max(0, sorted[i].STLI - sorted[i].FILI)
  }
  const CLI = Math.round((maxSTLI + cliIncrement) * 100) / 100

  let riskLevel: string
  let riskLevelKey: string
  let recommendation: string

  if (CLI <= 1.0) {
    riskLevel = 'Kabul Edilebilir'
    riskLevelKey = 'low'
    recommendation = 'Bilesik kaldirma gorevi guvenlidir.'
  } else if (CLI <= 2.0) {
    riskLevel = 'Artmis Risk'
    riskLevelKey = 'medium'
    recommendation = 'Bilesik kaldirma gorevi bazi calisanlar icin riskli. Gorevler gozden gecirilmeli.'
  } else if (CLI <= 3.0) {
    riskLevel = 'Yuksek Risk'
    riskLevelKey = 'high'
    recommendation = 'Bilesik kaldirma gorevi bircok calisan icin riskli. Gorev sayisi veya agirlik azaltilmali.'
  } else {
    riskLevel = 'Cok Yuksek Risk'
    riskLevelKey = 'very_high'
    recommendation = 'Bilesik kaldirma gorevi kabul edilemez. Acil is yeniden tasarimi gerekli.'
  }

  return {
    tasks: taskResults,
    CLI,
    riskLevel,
    riskLevelKey,
    recommendation,
  }
}

export const COUPLING_QUALITY_OPTIONS = [
  { value: 'good' as CouplingQuality, label: 'Iyi', description: 'Optimal tasima tutamagi, rahat kavrama' },
  { value: 'fair' as CouplingQuality, label: 'Orta', description: 'Kabul edilebilir ama ideal degil' },
  { value: 'poor' as CouplingQuality, label: 'Kotu', description: 'Tutamak yok veya zor kavrama' },
]

export const DURATION_OPTIONS = [
  { value: 'short' as LiftDuration, label: 'Kisa (<1 saat)', description: '1 saatten az, yeterli dinlenme' },
  { value: 'moderate' as LiftDuration, label: 'Orta (1-2 saat)', description: '1-2 saat, 30dk uygun tempolu calisma ile' },
  { value: 'long' as LiftDuration, label: 'Uzun (2-8 saat)', description: '2-8 saat, standart is gunü' },
]
