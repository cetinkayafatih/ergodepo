// REBA (Rapid Entire Body Assessment) Calculator
// Based on: Hignett, S. & McAtamney, L. (2000). Applied Ergonomics, 31(2), 201-205.

// Table A: Trunk (1-5) x Neck (1-3) x Legs (1-4)
const TABLE_A: number[][][] = [
  // Trunk 1
  [[1, 2, 3, 4], [1, 2, 3, 4], [3, 3, 5, 6]],
  // Trunk 2
  [[2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]],
  // Trunk 3
  [[2, 4, 5, 6], [4, 5, 6, 7], [5, 6, 7, 8]],
  // Trunk 4
  [[3, 5, 6, 7], [5, 6, 7, 8], [6, 7, 8, 9]],
  // Trunk 5
  [[4, 6, 7, 8], [6, 7, 8, 9], [7, 8, 9, 9]],
]

// Table B: Upper Arm (1-6) x Forearm (1-2) x Wrist (1-3)
const TABLE_B: number[][][] = [
  // Upper Arm 1
  [[1, 2, 2], [1, 2, 3]],
  // Upper Arm 2
  [[1, 2, 3], [2, 3, 4]],
  // Upper Arm 3
  [[3, 4, 5], [4, 5, 5]],
  // Upper Arm 4
  [[4, 5, 5], [5, 6, 7]],
  // Upper Arm 5
  [[6, 7, 8], [7, 8, 8]],
  // Upper Arm 6
  [[7, 8, 8], [8, 9, 9]],
]

// Table C: Score A (1-12) x Score B (1-12)
const TABLE_C: number[][] = [
  [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
  [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
  [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
  [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
  [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
  [6, 6, 6, 7, 8, 8, 9, 9, 10, 10, 10, 10],
  [7, 7, 7, 8, 9, 9, 9, 10, 10, 11, 11, 11],
  [8, 8, 8, 9, 10, 10, 10, 10, 10, 11, 11, 11],
  [9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12],
  [10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12],
  [11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12],
  [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12],
]

export interface REBAInput {
  // Group A (Trunk/Neck/Legs) - base scores
  trunkScore: number   // 1-5
  neckScore: number    // 1-3
  legScore: number     // 1-4
  // Group A adjustments
  trunkTwist: boolean
  trunkSideBend: boolean
  neckTwist: boolean
  neckSideBend: boolean
  // Group B (Upper Arm/Forearm/Wrist) - base scores
  upperArmScore: number // 1-6
  forearmScore: number   // 1-2
  wristScore: number     // 1-3
  // Group B adjustments
  shoulderRaised: boolean
  upperArmAbducted: boolean
  armSupported: boolean
  wristBentTwisted: boolean
  // Additional factors
  loadForce: number    // 0-3
  coupling: number     // 0-3
  // Activity score - 3 independent checkboxes (Hignett & McAtamney 2000)
  activityStatic: boolean     // +1: Static posture held >1 min
  activityRepetitive: boolean // +1: Repetitive movement >4 reps/min
  activityRapidChange: boolean // +1: Rapid/large posture changes
}

export interface REBAResult {
  scoreA: number
  scoreB: number
  scoreC: number
  activityScore: number
  finalScore: number
  riskLevel: string
  riskLevelKey: string
  actionRequired: string
  adjustedTrunkScore: number
  adjustedNeckScore: number
  adjustedUpperArmScore: number
  adjustedWristScore: number
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function calculateREBA(input: REBAInput): REBAResult {
  // Apply adjustments to base scores
  let adjustedTrunk = clamp(input.trunkScore, 1, 5)
  if (input.trunkTwist) adjustedTrunk += 1
  if (input.trunkSideBend) adjustedTrunk += 1

  let adjustedNeck = clamp(input.neckScore, 1, 3)
  if (input.neckTwist) adjustedNeck += 1
  if (input.neckSideBend) adjustedNeck += 1

  let adjustedUpperArm = clamp(input.upperArmScore, 1, 6)
  if (input.shoulderRaised) adjustedUpperArm += 1
  if (input.upperArmAbducted) adjustedUpperArm += 1
  if (input.armSupported) adjustedUpperArm -= 1

  let adjustedWrist = clamp(input.wristScore, 1, 3)
  if (input.wristBentTwisted) adjustedWrist += 1

  // Clamp adjusted scores to table dimensions
  const trunk = clamp(adjustedTrunk, 1, 5) - 1
  const neck = clamp(adjustedNeck, 1, 3) - 1
  const legs = clamp(input.legScore, 1, 4) - 1
  const upperArm = clamp(adjustedUpperArm, 1, 6) - 1
  const forearm = clamp(input.forearmScore, 1, 2) - 1
  const wrist = clamp(adjustedWrist, 1, 3) - 1

  // Table A lookup + Load/Force
  const tableAScore = TABLE_A[trunk][neck][legs]
  const scoreA = tableAScore + clamp(input.loadForce, 0, 3)

  // Table B lookup + Coupling
  const tableBScore = TABLE_B[upperArm][forearm][wrist]
  const scoreB = tableBScore + clamp(input.coupling, 0, 3)

  // Table C lookup
  const rowC = clamp(scoreA, 1, 12) - 1
  const colC = clamp(scoreB, 1, 12) - 1
  const scoreC = TABLE_C[rowC][colC]

  // Activity score = sum of 3 independent checkboxes (0-3)
  const activityScore =
    (input.activityStatic ? 1 : 0) +
    (input.activityRepetitive ? 1 : 0) +
    (input.activityRapidChange ? 1 : 0)

  // Final Score = Table C + Activity
  const finalScore = scoreC + activityScore

  // Risk level
  let riskLevel: string
  let riskLevelKey: string
  let actionRequired: string

  if (finalScore === 1) {
    riskLevel = 'Ihmal Edilebilir'
    riskLevelKey = 'negligible'
    actionRequired = 'Gerekli degil'
  } else if (finalScore <= 3) {
    riskLevel = 'Dusuk'
    riskLevelKey = 'low'
    actionRequired = 'Gerekli olabilir'
  } else if (finalScore <= 7) {
    riskLevel = 'Orta'
    riskLevelKey = 'medium'
    actionRequired = 'Gerekli'
  } else if (finalScore <= 10) {
    riskLevel = 'Yuksek'
    riskLevelKey = 'high'
    actionRequired = 'Kisa surede gerekli'
  } else {
    riskLevel = 'Cok Yuksek'
    riskLevelKey = 'very_high'
    actionRequired = 'Hemen gerekli'
  }

  return {
    scoreA,
    scoreB,
    scoreC,
    activityScore,
    finalScore,
    riskLevel,
    riskLevelKey,
    actionRequired,
    adjustedTrunkScore: clamp(adjustedTrunk, 1, 5),
    adjustedNeckScore: clamp(adjustedNeck, 1, 3),
    adjustedUpperArmScore: clamp(adjustedUpperArm, 1, 6),
    adjustedWristScore: clamp(adjustedWrist, 1, 3),
  }
}

// Body part score descriptions for the form
export const TRUNK_POSITIONS = [
  { score: 1, label: 'Dik (0°)', description: 'Govde dik pozisyonda' },
  { score: 2, label: '0-20° Esneme', description: 'Hafif one egilme' },
  { score: 3, label: '20-60° Esneme', description: 'Orta derecede one egilme' },
  { score: 4, label: '>60° Esneme', description: 'Asiri one egilme' },
  { score: 5, label: 'Uzanma', description: 'Govde ile uzanma hareketi' },
]

export const NECK_POSITIONS = [
  { score: 1, label: '0-20° Esneme', description: 'Normal boyun pozisyonu' },
  { score: 2, label: '>20° Esneme', description: 'One egilmis boyun' },
  { score: 3, label: 'Uzanma', description: 'Boyun geriye uzanmis' },
]

export const LEG_POSITIONS = [
  { score: 1, label: 'Dengeli', description: 'Her iki ayak uzerinde dengeli' },
  { score: 2, label: 'Tek Ayak', description: 'Tek ayak uzerinde' },
  { score: 3, label: 'Diz 30-60°', description: 'Dizler 30-60° bukuk' },
  { score: 4, label: 'Diz >60°', description: 'Dizler 60° uzerinde bukuk' },
]

export const UPPER_ARM_POSITIONS = [
  { score: 1, label: '0-20° Esneme', description: 'Kol govdeye yakin' },
  { score: 2, label: '20-45° Esneme', description: 'Kol hafif kaldirilmis' },
  { score: 3, label: '45-90° Esneme', description: 'Kol orta seviyede kaldirilmis' },
  { score: 4, label: '>90° Esneme', description: 'Kol yuksege kaldirilmis' },
  { score: 5, label: 'Omuz Yukari', description: 'Omuz yukari kaldirilmis' },
  { score: 6, label: 'Kol Desteksiz', description: 'Kol desteksiz ve agirligi var' },
]

export const FOREARM_POSITIONS = [
  { score: 1, label: '60-100°', description: 'Normal onkol pozisyonu' },
  { score: 2, label: '<60° veya >100°', description: 'Onkol asiri bukuk/duz' },
]

export const WRIST_POSITIONS = [
  { score: 1, label: '0-15°', description: 'Normal bilek pozisyonu' },
  { score: 2, label: '>15° Esneme', description: 'Bilek one/arkaya bukuk' },
  { score: 3, label: 'Bukme+Sapma', description: 'Bilek bukuk ve yana sapmis' },
]

export const LOAD_FORCE_OPTIONS = [
  { score: 0, label: '<5 kg', description: 'Hafif yuk' },
  { score: 1, label: '5-10 kg', description: 'Orta yuk' },
  { score: 2, label: '>10 kg', description: 'Agir yuk' },
  { score: 3, label: 'Ani/Hizli', description: 'Ani kuvvet veya sok' },
]

export const COUPLING_OPTIONS = [
  { score: 0, label: 'Iyi', description: 'Iyi tasima tutamagi' },
  { score: 1, label: 'Uygun', description: 'Kabul edilebilir kavrama' },
  { score: 2, label: 'Kotu', description: 'Zor kavrama' },
  { score: 3, label: 'Kabul Edilemez', description: 'Guvenli kavrama yok' },
]
