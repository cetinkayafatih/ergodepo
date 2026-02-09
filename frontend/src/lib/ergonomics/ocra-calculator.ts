// OCRA (Occupational Repetitive Action) Checklist Calculator
// Based on: Occhipinti, E. (1998). Ergonomics, 41(9), 1290-1311.
// ISO 11228-3 reference method for repetitive upper limb movements.

export interface OCRAInput {
  // Duration of repetitive task (minutes)
  taskDurationMinutes: number
  // Shift duration (minutes)
  shiftDurationMinutes: number

  // Recovery Multiplier
  // Number of hours without adequate recovery (0-8)
  hoursWithoutRecovery: number

  // Frequency Multiplier
  // Actions per minute for the arm being assessed
  actionsPerMinute: number
  // Are dynamic actions present?
  dynamicActions: boolean

  // Force Multiplier - subjective Borg CR-10 scale average
  // 0 = no force, 0.5-2 = very light, 3 = moderate, 4-5 = somewhat strong, 6-7 = strong, 8-10 = very strong
  averageForceScore: number

  // Posture Multiplier - awkward posture scores (0-8 each)
  shoulderScore: number  // 0=neutral, 1=flexion 0-20° mild, 2-4=flexion 20-80° moderate, 6-8=above shoulder
  elbowScore: number     // 0=neutral, 2=pronation/supination, 4=flexion >60°, 8=extreme
  wristScore: number     // 0=neutral, 2=extension/flexion 0-15°, 4=15-45°, 8=>45° or deviation
  handGripScore: number  // 0=power grip, 2=pinch, 4=wide span, 8=finger press

  // Additional Factors
  vibration: boolean           // +2 vibration exposure
  compression: boolean         // +2 localized compression
  coldTemperature: boolean     // +2 cold temperature
  gloves: boolean              // +1 glove use interfering with dexterity
  slipperyGrip: boolean        // +1 slippery/wet grip
  suddenMovements: boolean     // +1 sudden/jerky movements
  rhythmDetermined: boolean    // +1 work rhythm determined by machine
}

export interface OCRAResult {
  recoveryMultiplier: number
  frequencyMultiplier: number
  forceMultiplier: number
  postureMultiplier: number
  additionalMultiplier: number
  durationMultiplier: number
  checklistScore: number
  riskLevel: string
  riskLevelKey: string
  riskDescription: string
  riskColor: string
}

// Recovery Multiplier table (based on hours without recovery in 8h shift)
function getRecoveryMultiplier(hoursWithoutRecovery: number): number {
  const hours = Math.max(0, Math.min(8, hoursWithoutRecovery))
  // More hours without recovery = higher multiplier (worse)
  if (hours <= 0) return 1.0
  if (hours <= 1) return 1.0
  if (hours <= 2) return 1.5
  if (hours <= 3) return 2.0
  if (hours <= 4) return 2.5
  if (hours <= 5) return 3.0
  if (hours <= 6) return 3.5
  if (hours <= 7) return 4.0
  return 4.5
}

// Frequency Multiplier
function getFrequencyMultiplier(actionsPerMinute: number, dynamic: boolean): number {
  const apm = Math.max(0, actionsPerMinute)
  if (dynamic) {
    // Dynamic (repetitive) actions
    if (apm <= 20) return 0
    if (apm <= 30) return 1
    if (apm <= 40) return 3
    if (apm <= 50) return 4
    if (apm <= 60) return 6
    if (apm <= 70) return 8
    return 10
  } else {
    // Static (sustained) actions
    if (apm <= 2.5) return 0
    if (apm <= 5) return 2.5
    return 4.5
  }
}

// Force Multiplier (based on Borg CR-10)
function getForceMultiplier(borgScore: number): number {
  const score = Math.max(0, Math.min(10, borgScore))
  if (score <= 0.5) return 0
  if (score <= 1) return 2
  if (score <= 2) return 4
  if (score <= 3) return 6
  if (score <= 4) return 8
  if (score <= 5) return 12
  if (score <= 6) return 16
  if (score <= 7) return 24
  return 32
}

// Posture Multiplier - max of shoulder, elbow, wrist, hand scores
function getPostureMultiplier(shoulder: number, elbow: number, wrist: number, hand: number): number {
  return Math.max(shoulder, elbow, wrist, hand)
}

// Additional Factors Multiplier
function getAdditionalMultiplier(input: OCRAInput): number {
  let score = 0
  if (input.vibration) score += 2
  if (input.compression) score += 2
  if (input.coldTemperature) score += 2
  if (input.gloves) score += 1
  if (input.slipperyGrip) score += 1
  if (input.suddenMovements) score += 1
  if (input.rhythmDetermined) score += 1
  return score
}

// Duration Multiplier (ratio of task time to shift time)
function getDurationMultiplier(taskMinutes: number, shiftMinutes: number): number {
  if (shiftMinutes <= 0) return 1.0
  const ratio = taskMinutes / shiftMinutes
  if (ratio <= 0.33) return 0.5
  if (ratio <= 0.50) return 0.65
  if (ratio <= 0.67) return 0.75
  if (ratio <= 0.83) return 0.85
  if (ratio <= 1.0) return 1.0
  return 1.5
}

export function calculateOCRA(input: OCRAInput): OCRAResult {
  const recoveryMultiplier = getRecoveryMultiplier(input.hoursWithoutRecovery)
  const frequencyMultiplier = getFrequencyMultiplier(input.actionsPerMinute, input.dynamicActions)
  const forceMultiplier = getForceMultiplier(input.averageForceScore)
  const postureMultiplier = getPostureMultiplier(
    input.shoulderScore, input.elbowScore, input.wristScore, input.handGripScore
  )
  const additionalMultiplier = getAdditionalMultiplier(input)
  const durationMultiplier = getDurationMultiplier(input.taskDurationMinutes, input.shiftDurationMinutes)

  // OCRA Checklist Score = (Recovery + Frequency + Force + Posture + Additional) × Duration
  const rawScore = recoveryMultiplier + frequencyMultiplier + forceMultiplier + postureMultiplier + additionalMultiplier
  const checklistScore = Math.round(rawScore * durationMultiplier * 100) / 100

  // Risk classification (Occhipinti 1998)
  let riskLevel: string
  let riskLevelKey: string
  let riskDescription: string
  let riskColor: string

  if (checklistScore <= 7.5) {
    riskLevel = 'Optimal'
    riskLevelKey = 'negligible'
    riskDescription = 'Risk yok. Mevcut kosullar kabul edilebilir.'
    riskColor = '#22c55e'
  } else if (checklistScore <= 11.0) {
    riskLevel = 'Kabul Edilebilir'
    riskLevelKey = 'low'
    riskDescription = 'Sinirda risk. Kontrol altinda tutulmali, iyilestirme onerilir.'
    riskColor = '#84cc16'
  } else if (checklistScore <= 14.0) {
    riskLevel = 'Sinirda Risk'
    riskLevelKey = 'medium'
    riskDescription = 'Orta risk. Is istasyonu yeniden tasarlanmali.'
    riskColor = '#eab308'
  } else if (checklistScore <= 22.5) {
    riskLevel = 'Yuksek Risk'
    riskLevelKey = 'high'
    riskDescription = 'Yuksek risk. Hizli bir sekilde is tasarimi degistirilmeli.'
    riskColor = '#f97316'
  } else {
    riskLevel = 'Cok Yuksek Risk'
    riskLevelKey = 'very_high'
    riskDescription = 'Cok yuksek risk. Derhal mudahale gerekli.'
    riskColor = '#ef4444'
  }

  return {
    recoveryMultiplier,
    frequencyMultiplier,
    forceMultiplier,
    postureMultiplier,
    additionalMultiplier,
    durationMultiplier,
    checklistScore,
    riskLevel,
    riskLevelKey,
    riskDescription,
    riskColor,
  }
}

// Labels for UI
export const SHOULDER_SCORES = [
  { score: 0, label: 'Notr', description: 'Omuz notr pozisyonda' },
  { score: 1, label: '0-20° Fleksiyon (hafif)', description: 'Hafif kolun one kaldirmasi' },
  { score: 2, label: '20-40° Fleksiyon', description: 'Orta seviyede kol kaldirma' },
  { score: 4, label: '40-80° Fleksiyon', description: 'Belirgin kol kaldirma' },
  { score: 6, label: '80-120° Fleksiyon', description: 'Kol omuz hizasi civari' },
  { score: 8, label: '>120° veya Uzanma', description: 'Kol omuz uzerinde veya uzanma' },
]

export const ELBOW_SCORES = [
  { score: 0, label: 'Notr', description: 'Dirsek notr pozisyonda' },
  { score: 2, label: 'Pronasyon/Supinasyon', description: 'Onkol donme hareketi' },
  { score: 4, label: 'Fleksiyon >60°', description: 'Dirsek 60 dereceden fazla bukuk' },
  { score: 8, label: 'Asiri Pozisyon', description: 'Dirsek asiri bukme/germe' },
]

export const WRIST_SCORES = [
  { score: 0, label: 'Notr', description: 'Bilek notr pozisyonda' },
  { score: 2, label: '0-15° Esneme/Germe', description: 'Hafif bilek hareketi' },
  { score: 4, label: '15-45° Esneme/Germe', description: 'Orta bilek hareketi' },
  { score: 8, label: '>45° veya Sapma', description: 'Asiri bilek esneme veya yana sapma' },
]

export const HAND_GRIP_SCORES = [
  { score: 0, label: 'Guc Kavramasi (Power Grip)', description: 'Tam avuc ile kavrama' },
  { score: 2, label: 'Pense Kavrama (Pinch)', description: 'Parmak ucu ile kavrama' },
  { score: 4, label: 'Genis Acma', description: 'El genis acik tutma' },
  { score: 8, label: 'Parmak Basisi', description: 'Tek parmakla basma hareketi' },
]
