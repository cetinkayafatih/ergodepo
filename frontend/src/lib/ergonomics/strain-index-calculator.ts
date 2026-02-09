// Strain Index (SI) / Job Strain Index (JSI) Calculator
// Based on: Moore, J.S. & Garg, A. (1995). The Strain Index: A proposed method to analyze jobs
// for risk of distal upper extremity disorders. AIHA Journal, 56(5), 443-458.

export interface StrainIndexInput {
  // Intensity of Exertion (IE) - perceived effort level
  intensityOfExertion: number // 1=light, 2=somewhat hard, 3=hard, 4=very hard, 5=near maximal
  // Duration of Exertion (DE) - % of cycle time spent exerting
  durationOfExertionPercent: number // 0-100
  // Efforts per Minute (EM)
  effortsPerMinute: number
  // Hand/Wrist Posture (HWP)
  handWristPosture: number // 1=very good (neutral), 2=good, 3=fair, 4=bad, 5=very bad
  // Speed of Work (SW)
  speedOfWork: number // 1=very slow, 2=slow, 3=fair, 4=fast, 5=very fast
  // Duration per Day (DD) in hours
  durationPerDayHours: number
}

export interface StrainIndexResult {
  intensityMultiplier: number
  durationMultiplier: number
  effortsMultiplier: number
  postureMultiplier: number
  speedMultiplier: number
  dayDurationMultiplier: number
  strainIndex: number
  riskLevel: string
  riskLevelKey: string
  riskDescription: string
  riskColor: string
}

// Intensity of Exertion Multiplier (IE)
function getIntensityMultiplier(rating: number): number {
  switch (Math.round(rating)) {
    case 1: return 1.0   // Light
    case 2: return 3.0   // Somewhat hard
    case 3: return 6.0   // Hard
    case 4: return 9.0   // Very hard
    case 5: return 13.0  // Near maximal
    default: return 1.0
  }
}

// Duration of Exertion Multiplier (DE)
function getDurationMultiplier(percent: number): number {
  const p = Math.max(0, Math.min(100, percent))
  if (p < 10) return 0.5
  if (p < 30) return 1.0
  if (p < 50) return 1.5
  if (p < 80) return 2.0
  return 3.0
}

// Efforts per Minute Multiplier (EM)
function getEffortsMultiplier(effortsPerMin: number): number {
  const e = Math.max(0, effortsPerMin)
  if (e < 4) return 0.5
  if (e < 9) return 1.0
  if (e < 15) return 1.5
  if (e < 20) return 2.0
  return 3.0
}

// Hand/Wrist Posture Multiplier (HWP)
function getPostureMultiplier(rating: number): number {
  switch (Math.round(rating)) {
    case 1: return 1.0  // Very good (neutral)
    case 2: return 1.0  // Good
    case 3: return 1.5  // Fair
    case 4: return 2.0  // Bad
    case 5: return 3.0  // Very bad
    default: return 1.0
  }
}

// Speed of Work Multiplier (SW)
function getSpeedMultiplier(rating: number): number {
  switch (Math.round(rating)) {
    case 1: return 1.0  // Very slow
    case 2: return 1.0  // Slow
    case 3: return 1.0  // Fair
    case 4: return 1.5  // Fast
    case 5: return 2.0  // Very fast
    default: return 1.0
  }
}

// Duration per Day Multiplier (DD)
function getDayDurationMultiplier(hours: number): number {
  const h = Math.max(0, hours)
  if (h < 1) return 0.25
  if (h < 2) return 0.5
  if (h < 4) return 0.75
  if (h < 8) return 1.0
  return 1.5
}

export function calculateStrainIndex(input: StrainIndexInput): StrainIndexResult {
  const intensityMultiplier = getIntensityMultiplier(input.intensityOfExertion)
  const durationMultiplier = getDurationMultiplier(input.durationOfExertionPercent)
  const effortsMultiplier = getEffortsMultiplier(input.effortsPerMinute)
  const postureMultiplier = getPostureMultiplier(input.handWristPosture)
  const speedMultiplier = getSpeedMultiplier(input.speedOfWork)
  const dayDurationMultiplier = getDayDurationMultiplier(input.durationPerDayHours)

  // SI = IE × DE × EM × HWP × SW × DD
  const strainIndex = Math.round(
    intensityMultiplier *
    durationMultiplier *
    effortsMultiplier *
    postureMultiplier *
    speedMultiplier *
    dayDurationMultiplier * 100
  ) / 100

  let riskLevel: string
  let riskLevelKey: string
  let riskDescription: string
  let riskColor: string

  if (strainIndex < 3) {
    riskLevel = 'Dusuk Risk'
    riskLevelKey = 'low'
    riskDescription = 'Gorev guvenli kabul edilir. Mevcut kosullarda distal ust ekstremite riski dusuktur.'
    riskColor = '#22c55e'
  } else if (strainIndex <= 5) {
    riskLevel = 'Belirsiz Bolge'
    riskLevelKey = 'medium'
    riskDescription = 'Belirsiz risk bolgesi. Gorev daha detayli incelenmeli, mumkunse iyilestirilmelidir.'
    riskColor = '#eab308'
  } else if (strainIndex <= 7) {
    riskLevel = 'Bazi Risk'
    riskLevelKey = 'high'
    riskDescription = 'Tehlikeli gorev. Is istasyonu yeniden tasarlanmali, risk azaltma onlemleri alinmali.'
    riskColor = '#f97316'
  } else {
    riskLevel = 'Tehlikeli'
    riskLevelKey = 'very_high'
    riskDescription = 'Cok yuksek risk. Distal ust ekstremite rahatsizliklari beklenir. Derhal mudahale gerekli.'
    riskColor = '#ef4444'
  }

  return {
    intensityMultiplier,
    durationMultiplier,
    effortsMultiplier,
    postureMultiplier,
    speedMultiplier,
    dayDurationMultiplier,
    strainIndex,
    riskLevel,
    riskLevelKey,
    riskDescription,
    riskColor,
  }
}

// Labels for UI
export const INTENSITY_OPTIONS = [
  { score: 1, label: 'Hafif (Light)', description: 'Rahat, minimum caba gerektiren gorev' },
  { score: 2, label: 'Biraz Zor (Somewhat Hard)', description: 'Fark edilir caba gerektiren gorev' },
  { score: 3, label: 'Zor (Hard)', description: 'Belirgin caba gerektiren gorev' },
  { score: 4, label: 'Cok Zor (Very Hard)', description: 'Guclu caba gerektiren gorev' },
  { score: 5, label: 'Maksimuma Yakin (Near Maximal)', description: 'Maksimum caba gerektiren gorev' },
]

export const POSTURE_OPTIONS = [
  { score: 1, label: 'Cok Iyi (Notr)', description: 'Bilek notr pozisyonda, sapma yok' },
  { score: 2, label: 'Iyi', description: 'Bilekte cok hafif sapma' },
  { score: 3, label: 'Orta', description: 'Bilekte belirgin sapma veya esneme' },
  { score: 4, label: 'Kotu', description: 'Bilekte belirgin deviasyon' },
  { score: 5, label: 'Cok Kotu', description: 'Bilekte asiri deviasyon veya tam esneme' },
]

export const SPEED_OPTIONS = [
  { score: 1, label: 'Cok Yavas', description: 'Cok rahat tempo' },
  { score: 2, label: 'Yavas', description: 'Rahat tempo' },
  { score: 3, label: 'Normal', description: 'Makul is temposu' },
  { score: 4, label: 'Hizli', description: 'Hizli tempo, zorlaniyor' },
  { score: 5, label: 'Cok Hizli', description: 'Cok hizli, tempoya yetisememe riski' },
]
