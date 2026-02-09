// RULA (Rapid Upper Limb Assessment) Calculator
// Complete implementation with accurate scoring tables

// Table A: Upper Arm (1-6) x Forearm (1-3) x Wrist (1-4) x Wrist Twist (1-2)
const TABLE_A: number[][][][] = [
  // Upper Arm 1
  [
    [[1, 2], [2, 2], [2, 3], [3, 3]], // FA 1
    [[2, 2], [2, 2], [3, 3], [3, 3]], // FA 2
    [[2, 3], [3, 3], [3, 3], [4, 4]], // FA 3
  ],
  // Upper Arm 2
  [
    [[2, 3], [3, 3], [3, 4], [4, 4]],
    [[3, 3], [3, 3], [3, 4], [4, 4]],
    [[3, 4], [4, 4], [4, 4], [5, 5]],
  ],
  // Upper Arm 3
  [
    [[3, 3], [4, 4], [4, 4], [5, 5]],
    [[3, 4], [4, 4], [4, 4], [5, 5]],
    [[4, 4], [4, 4], [4, 5], [5, 5]],
  ],
  // Upper Arm 4
  [
    [[4, 4], [4, 4], [4, 5], [5, 5]],
    [[4, 4], [4, 4], [4, 5], [5, 5]],
    [[4, 4], [4, 5], [5, 5], [6, 6]],
  ],
  // Upper Arm 5
  [
    [[5, 5], [5, 5], [5, 6], [6, 7]],
    [[5, 6], [6, 6], [6, 7], [7, 7]],
    [[6, 6], [6, 7], [7, 7], [7, 8]],
  ],
  // Upper Arm 6
  [
    [[7, 7], [7, 7], [7, 8], [8, 9]],
    [[8, 8], [8, 8], [8, 9], [9, 9]],
    [[9, 9], [9, 9], [9, 9], [9, 9]],
  ],
]

// Table B: Neck (1-6) x Trunk (1-6) x Legs (1-2)
const TABLE_B: number[][][] = [
  // Neck 1
  [[1, 3], [2, 3], [3, 4], [5, 5], [6, 6], [7, 7]],
  // Neck 2
  [[2, 3], [2, 3], [4, 5], [5, 5], [6, 7], [7, 7]],
  // Neck 3
  [[3, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 7]],
  // Neck 4
  [[5, 5], [5, 6], [6, 7], [7, 7], [7, 7], [8, 8]],
  // Neck 5
  [[7, 7], [7, 7], [7, 8], [8, 8], [8, 8], [8, 8]],
  // Neck 6
  [[8, 8], [8, 8], [8, 8], [8, 9], [9, 9], [9, 9]],
]

// Table C: Wrist/Arm Score (1-8+) x Neck/Trunk/Leg Score (1-7+)
const TABLE_C: number[][] = [
  [1, 2, 3, 3, 4, 5, 5],
  [2, 2, 3, 4, 4, 5, 5],
  [3, 3, 3, 4, 4, 5, 6],
  [3, 3, 3, 4, 5, 6, 6],
  [4, 4, 4, 5, 6, 7, 7],
  [4, 4, 5, 6, 6, 7, 7],
  [5, 5, 6, 6, 7, 7, 7],
  [5, 5, 6, 7, 7, 7, 7], // 8+
]

export interface RULAInput {
  // Group A (Upper Limb)
  upperArmScore: number    // 1-6
  forearmScore: number     // 1-3
  wristScore: number       // 1-4
  wristTwistScore: number  // 1-2
  // Group B (Neck/Trunk/Legs)
  neckScore: number        // 1-6
  trunkScore: number       // 1-6
  legScore: number         // 1-2
  // Additional
  muscleUse: number        // 0 or 1
  forceLoad: number        // 0-3
  // Adjustment factors
  upperArmShoulderRaised: boolean   // +1 shoulder raised
  upperArmAbducted: boolean         // +1 arm abducted
  upperArmSupported: boolean        // -1 arm supported/leaning
  forearmMidlineCrossing: boolean   // +1 forearm crosses midline
  forearmOutside: boolean           // +1 forearm goes outside body
  wristDeviation: boolean           // +1 wrist deviation (side bend)
  neckTwist: boolean                // +1 neck twist
  neckSideBend: boolean             // +1 neck side bend
  trunkTwist: boolean               // +1 trunk twist
  trunkSideBend: boolean            // +1 trunk side bend
}

export interface RULAResult {
  wristArmScore: number
  neckTrunkLegScore: number
  finalScore: number
  riskLevel: string
  riskLevelKey: string
  actionLevel: number
  actionRequired: string
  adjustedUpperArmScore: number
  adjustedForearmScore: number
  adjustedWristScore: number
  adjustedNeckScore: number
  adjustedTrunkScore: number
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function calculateRULA(input: RULAInput): RULAResult {
  // Apply adjustments BEFORE table lookup
  let adjustedUpperArmScore = input.upperArmScore
  if (input.upperArmShoulderRaised) adjustedUpperArmScore += 1
  if (input.upperArmAbducted) adjustedUpperArmScore += 1
  if (input.upperArmSupported) adjustedUpperArmScore -= 1
  adjustedUpperArmScore = clamp(adjustedUpperArmScore, 1, 6)

  let adjustedForearmScore = input.forearmScore
  if (input.forearmMidlineCrossing) adjustedForearmScore += 1
  if (input.forearmOutside) adjustedForearmScore += 1
  adjustedForearmScore = clamp(adjustedForearmScore, 1, 3)

  let adjustedWristScore = input.wristScore
  if (input.wristDeviation) adjustedWristScore += 1
  adjustedWristScore = clamp(adjustedWristScore, 1, 4)

  let adjustedNeckScore = input.neckScore
  if (input.neckTwist) adjustedNeckScore += 1
  if (input.neckSideBend) adjustedNeckScore += 1
  adjustedNeckScore = clamp(adjustedNeckScore, 1, 6)

  let adjustedTrunkScore = input.trunkScore
  if (input.trunkTwist) adjustedTrunkScore += 1
  if (input.trunkSideBend) adjustedTrunkScore += 1
  adjustedTrunkScore = clamp(adjustedTrunkScore, 1, 6)

  // Convert to table indices (0-based)
  const ua = adjustedUpperArmScore - 1
  const fa = adjustedForearmScore - 1
  const w = adjustedWristScore - 1
  const wt = clamp(input.wristTwistScore, 1, 2) - 1
  const neck = adjustedNeckScore - 1
  const trunk = adjustedTrunkScore - 1
  const legs = clamp(input.legScore, 1, 2) - 1

  // Table A lookup
  const tableAScore = TABLE_A[ua][fa][w][wt]
  const wristArmScore = tableAScore + clamp(input.muscleUse, 0, 1) + clamp(input.forceLoad, 0, 3)

  // Table B lookup
  const tableBScore = TABLE_B[neck][trunk][legs]
  const neckTrunkLegScore = tableBScore + clamp(input.muscleUse, 0, 1) + clamp(input.forceLoad, 0, 3)

  // Table C lookup
  const rowC = clamp(wristArmScore, 1, 8) - 1
  const colC = clamp(neckTrunkLegScore, 1, 7) - 1
  const finalScore = TABLE_C[Math.min(rowC, 7)][Math.min(colC, 6)]

  // Risk level
  let riskLevel: string
  let riskLevelKey: string
  let actionLevel: number
  let actionRequired: string

  if (finalScore <= 2) {
    riskLevel = 'Kabul Edilebilir'
    riskLevelKey = 'low'
    actionLevel = 1
    actionRequired = 'Postuur kabul edilebilir (uzun sure devam etmez veya tekrarlanmazsa)'
  } else if (finalScore <= 4) {
    riskLevel = 'Arastirilmali'
    riskLevelKey = 'medium'
    actionLevel = 2
    actionRequired = 'Daha fazla arastirma gerekli, degisiklik gerekebilir'
  } else if (finalScore <= 6) {
    riskLevel = 'Kisa Surede Degistirilmeli'
    riskLevelKey = 'high'
    actionLevel = 3
    actionRequired = 'Arastirma ve degisiklik kisa surede yapilmali'
  } else {
    riskLevel = 'Hemen Degistirilmeli'
    riskLevelKey = 'very_high'
    actionLevel = 4
    actionRequired = 'Arastirma ve degisiklik hemen yapilmali'
  }

  return {
    wristArmScore,
    neckTrunkLegScore,
    finalScore,
    riskLevel,
    riskLevelKey,
    actionLevel,
    actionRequired,
    adjustedUpperArmScore,
    adjustedForearmScore,
    adjustedWristScore,
    adjustedNeckScore,
    adjustedTrunkScore,
  }
}

// RULA body part descriptions
export const RULA_UPPER_ARM_POSITIONS = [
  { score: 1, label: '20° esneme - 20° germe', description: 'Kol govdeye yakin' },
  { score: 2, label: '>20° germe veya 20-45° esneme', description: 'Kol hafif yukari' },
  { score: 3, label: '45-90° esneme', description: 'Kol yukari kaldirilmis' },
  { score: 4, label: '>90° esneme', description: 'Kol cok yukari kaldirilmis' },
  { score: 5, label: 'Omuz yukari + abduksiyon', description: 'Omuz yukari ve kol acik' },
  { score: 6, label: 'Kol desteksiz + yuk', description: 'Kol destek yok + yuk tasima' },
]

export const RULA_FOREARM_POSITIONS = [
  { score: 1, label: '60-100° esneme', description: 'Normal onkol acisi' },
  { score: 2, label: '<60° veya >100° esneme', description: 'Onkol asiri bukuk/duz' },
  { score: 3, label: 'Orta hatti gecme', description: 'Onkol vucut orta hattini gecmis' },
]

export const RULA_WRIST_POSITIONS = [
  { score: 1, label: 'Notr pozisyon', description: 'Bilek duz' },
  { score: 2, label: '0-15° esneme/germe', description: 'Bilek hafif bukuk' },
  { score: 3, label: '>15° esneme/germe', description: 'Bilek asiri bukuk' },
  { score: 4, label: 'Esneme + sapma', description: 'Bilek bukuk ve yana sapmis' },
]

export const RULA_WRIST_TWIST = [
  { score: 1, label: 'Orta alanda', description: 'Bilek donme araligi ortasinda' },
  { score: 2, label: 'Aralık sonunda', description: 'Bilek donme araligi sonunda' },
]

export const RULA_NECK_POSITIONS = [
  { score: 1, label: '0-10° esneme', description: 'Boyun hafif one' },
  { score: 2, label: '10-20° esneme', description: 'Boyun orta one egilme' },
  { score: 3, label: '>20° esneme', description: 'Boyun asiri one' },
  { score: 4, label: 'Germe', description: 'Boyun geriye egilmis' },
  { score: 5, label: 'Yana egilme', description: 'Boyun yana egilmis' },
  { score: 6, label: 'Donme', description: 'Boyun dondurulmus' },
]

export const RULA_TRUNK_POSITIONS = [
  { score: 1, label: 'Destekli oturma', description: 'Destekli ve dengeli oturma' },
  { score: 2, label: '0-20° esneme', description: 'Govde hafif one' },
  { score: 3, label: '20-60° esneme', description: 'Govde orta one egilme' },
  { score: 4, label: '>60° esneme', description: 'Govde asiri one egilme' },
  { score: 5, label: 'Yana egilme', description: 'Govde yana egilmis' },
  { score: 6, label: 'Donme', description: 'Govde dondurulmus' },
]

export const RULA_LEG_POSITIONS = [
  { score: 1, label: 'Dengeli / Oturma', description: 'Ayaklar dengeli veya oturuyor' },
  { score: 2, label: 'Dengesiz', description: 'Ayaklar dengesiz veya tek ayak' },
]

export const RULA_MUSCLE_USE = [
  { score: 0, label: 'Dinamik', description: 'Pozisyon statik degil' },
  { score: 1, label: 'Statik', description: '1+ dakika statik pozisyon veya 4+ tekrar/dk' },
]

export const RULA_FORCE_LOAD = [
  { score: 0, label: '<2 kg (aralikli)', description: 'Hafif veya yuksuz' },
  { score: 1, label: '2-10 kg (aralikli)', description: 'Orta yuk aralikli' },
  { score: 2, label: '2-10 kg (statik/tekrarli)', description: 'Orta yuk surekli' },
  { score: 3, label: '>10 kg veya ani', description: 'Agir yuk veya ani kuvvet' },
]
