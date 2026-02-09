// QEC (Quick Exposure Check) Calculator
// Based on: David, G., Woods, V., Li, G. & Buckle, P. (2008). The development of the Quick
// Exposure Check (QEC) for assessing exposure to risk factors for work-related musculoskeletal
// disorders. Applied Ergonomics, 39(1), 57-69.

export interface QECObserverInput {
  // Back posture (A1): 1=almost neutral, 2=moderately flexed, 3=excessively flexed/twisted
  backPosture: number
  // Back movement (A2): 1=static/infrequent, 2=frequent, 3=very frequent
  backMovement: number
  // Shoulder/arm posture (B1): 1=low, 2=at shoulder, 3=above shoulder
  shoulderArmPosture: number
  // Shoulder/arm movement (B2): 1=infrequent, 2=frequent, 3=very frequent
  shoulderArmMovement: number
  // Wrist/hand posture (C1): 1=almost straight, 2=deviated/bent
  wristHandPosture: number
  // Wrist/hand movement (C2): 1=infrequent, 2=10+ times/min, 3=very frequent (20+/min)
  wristHandMovement: number
  // Neck posture (D1): 1=almost neutral, 2=occasionally twisted/bent, 3=continuously twisted/bent
  neckPosture: number
}

export interface QECWorkerInput {
  // Maximum weight handled (E1): 1=light (<5kg), 2=moderate (5-10kg), 3=heavy (10-20kg), 4=very heavy (>20kg)
  maxWeightHandled: number
  // Average time on task per day (F1): 1=<2h, 2=2-4h, 3=>4h
  taskDurationPerDay: number
  // Maximum force exerted with hand (G1): 1=low, 2=medium, 3=high
  maxForceHand: number
  // Visual demand of task (H1): 1=low, 2=high
  visualDemand: number
  // Driving, use of vibrating tools, work pace, stress (I1-I3)
  driving: number // 1=never, 2=<1h, 3=1-4h, 4=>4h
  vibration: number // 1=never, 2=<1h, 3=1-4h, 4=>4h
  workPace: number // 1=not difficult, 2=sometimes difficult, 3=often difficult
  stressLevel: number // 1=not stressful, 2=moderately, 3=very stressful
}

export interface QECResult {
  backScore: number
  backMaxScore: number
  shoulderArmScore: number
  shoulderArmMaxScore: number
  wristHandScore: number
  wristHandMaxScore: number
  neckScore: number
  neckMaxScore: number
  drivingScore: number
  vibrationScore: number
  workPaceScore: number
  stressScore: number
  totalScore: number
  maxPossibleScore: number
  exposurePercent: number
  riskLevel: string
  riskLevelKey: string
  riskDescription: string
  riskColor: string
}

// Interaction scoring tables (Observer rating × Worker rating)
// Back score = f(A1, A2, E1, F1)
function calculateBackScore(obs: QECObserverInput, worker: QECWorkerInput): { score: number; maxScore: number } {
  // Back posture × Weight
  const backPostureWeight: number[][] = [
    [2, 4, 6, 8],   // A1=1
    [4, 6, 8, 10],  // A1=2
    [6, 8, 10, 12], // A1=3
  ]
  // Back movement × Duration
  const backMovementDuration: number[][] = [
    [2, 4, 6],  // A2=1
    [4, 6, 8],  // A2=2
    [6, 8, 10], // A2=3
  ]

  const pw = backPostureWeight[Math.min(obs.backPosture - 1, 2)][Math.min(worker.maxWeightHandled - 1, 3)]
  const md = backMovementDuration[Math.min(obs.backMovement - 1, 2)][Math.min(worker.taskDurationPerDay - 1, 2)]
  return { score: pw + md, maxScore: 22 }
}

// Shoulder/arm score = f(B1, B2, E1, F1)
function calculateShoulderScore(obs: QECObserverInput, worker: QECWorkerInput): { score: number; maxScore: number } {
  const shoulderPostureWeight: number[][] = [
    [2, 4, 6, 8],   // B1=1
    [4, 6, 8, 10],  // B1=2
    [6, 8, 10, 12], // B1=3
  ]
  const shoulderMovementDuration: number[][] = [
    [2, 4, 6],  // B2=1
    [4, 6, 8],  // B2=2
    [6, 8, 10], // B2=3
  ]

  const pw = shoulderPostureWeight[Math.min(obs.shoulderArmPosture - 1, 2)][Math.min(worker.maxWeightHandled - 1, 3)]
  const md = shoulderMovementDuration[Math.min(obs.shoulderArmMovement - 1, 2)][Math.min(worker.taskDurationPerDay - 1, 2)]
  return { score: pw + md, maxScore: 22 }
}

// Wrist/hand score = f(C1, C2, G1, F1)
function calculateWristScore(obs: QECObserverInput, worker: QECWorkerInput): { score: number; maxScore: number } {
  const wristPostureForce: number[][] = [
    [2, 4, 6],  // C1=1
    [4, 6, 8],  // C1=2
  ]
  const wristMovementDuration: number[][] = [
    [2, 4, 6],  // C2=1
    [4, 6, 8],  // C2=2
    [6, 8, 10], // C2=3
  ]

  const pf = wristPostureForce[Math.min(obs.wristHandPosture - 1, 1)][Math.min(worker.maxForceHand - 1, 2)]
  const md = wristMovementDuration[Math.min(obs.wristHandMovement - 1, 2)][Math.min(worker.taskDurationPerDay - 1, 2)]
  return { score: pf + md, maxScore: 18 }
}

// Neck score = f(D1, H1, F1)
function calculateNeckScore(obs: QECObserverInput, worker: QECWorkerInput): { score: number; maxScore: number } {
  const neckPostureVisual: number[][] = [
    [2, 4],  // D1=1
    [4, 6],  // D1=2
    [6, 8],  // D1=3
  ]
  const durationAdd: number[] = [2, 4, 6]  // F1=1,2,3

  const pv = neckPostureVisual[Math.min(obs.neckPosture - 1, 2)][Math.min(worker.visualDemand - 1, 1)]
  const d = durationAdd[Math.min(worker.taskDurationPerDay - 1, 2)]
  return { score: pv + d, maxScore: 14 }
}

export function calculateQEC(observer: QECObserverInput, worker: QECWorkerInput): QECResult {
  const back = calculateBackScore(observer, worker)
  const shoulder = calculateShoulderScore(observer, worker)
  const wrist = calculateWristScore(observer, worker)
  const neck = calculateNeckScore(observer, worker)

  // Additional scores (direct worker ratings)
  const drivingScore = worker.driving
  const vibrationScore = worker.vibration
  const workPaceScore = worker.workPace
  const stressScore = worker.stressLevel

  // Total body region scores
  const totalScore = back.score + shoulder.score + wrist.score + neck.score
  const maxPossibleScore = back.maxScore + shoulder.maxScore + wrist.maxScore + neck.maxScore
  const exposurePercent = Math.round((totalScore / maxPossibleScore) * 100)

  let riskLevel: string
  let riskLevelKey: string
  let riskDescription: string
  let riskColor: string

  if (exposurePercent < 40) {
    riskLevel = 'Kabul Edilebilir'
    riskLevelKey = 'low'
    riskDescription = 'Maruziyet kabul edilebilir seviyede. Mevcut kosullar korunabilir.'
    riskColor = '#22c55e'
  } else if (exposurePercent < 50) {
    riskLevel = 'Dusuk Maruziyet'
    riskLevelKey = 'medium'
    riskDescription = 'Dusuk-orta seviye maruziyet. Iyilestirme onerilir, daha detayli inceleme yapilmali.'
    riskColor = '#eab308'
  } else if (exposurePercent < 70) {
    riskLevel = 'Yuksek Maruziyet'
    riskLevelKey = 'high'
    riskDescription = 'Yuksek maruziyet. Yakin gelecekte is istasyonunda degisiklik yapilmali.'
    riskColor = '#f97316'
  } else {
    riskLevel = 'Cok Yuksek Maruziyet'
    riskLevelKey = 'very_high'
    riskDescription = 'Cok yuksek maruziyet. Acil aksiyon gerekli, gorev derhal yeniden tasarlanmali.'
    riskColor = '#ef4444'
  }

  return {
    backScore: back.score,
    backMaxScore: back.maxScore,
    shoulderArmScore: shoulder.score,
    shoulderArmMaxScore: shoulder.maxScore,
    wristHandScore: wrist.score,
    wristHandMaxScore: wrist.maxScore,
    neckScore: neck.score,
    neckMaxScore: neck.maxScore,
    drivingScore,
    vibrationScore,
    workPaceScore,
    stressScore,
    totalScore,
    maxPossibleScore,
    exposurePercent,
    riskLevel,
    riskLevelKey,
    riskDescription,
    riskColor,
  }
}

// Observer input labels
export const BACK_POSTURE_OPTIONS = [
  { score: 1, label: 'Neredeyse Notr', description: 'Sirt neredeyse dik pozisyonda' },
  { score: 2, label: 'Orta Fleksiyon/Rotasyon', description: 'Sirt orta derecede bukuk veya donuk' },
  { score: 3, label: 'Asiri Fleksiyon/Rotasyon', description: 'Sirt asiri bukuk, donuk veya yana egik' },
]

export const BACK_MOVEMENT_OPTIONS = [
  { score: 1, label: 'Statik/Nadir', description: 'Sirt hareketi yok veya nadiren' },
  { score: 2, label: 'Sik', description: 'Sirt sik sik hareket ediyor' },
  { score: 3, label: 'Cok Sik', description: 'Sirt surekli hareket halinde' },
]

export const SHOULDER_POSTURE_OPTIONS = [
  { score: 1, label: 'Dusuk Seviye', description: 'Eller bel altinda calisiyor' },
  { score: 2, label: 'Omuz Hizasi', description: 'Eller yaklasik omuz hizasinda' },
  { score: 3, label: 'Omuz Uzerinde', description: 'Eller omuz seviyesinin uzerinde' },
]

export const SHOULDER_MOVEMENT_OPTIONS = [
  { score: 1, label: 'Nadir', description: 'Kol hareketi seyrek' },
  { score: 2, label: 'Sik', description: 'Kol sik sik hareket ediyor' },
  { score: 3, label: 'Cok Sik', description: 'Kol surekli hareket halinde' },
]

export const WRIST_POSTURE_OPTIONS = [
  { score: 1, label: 'Neredeyse Duz', description: 'Bilek neredeyse notr pozisyonda' },
  { score: 2, label: 'Sapma/Bukuk', description: 'Bilek belirgin sekilde sapma gosteriyor veya bukuk' },
]

export const WRIST_MOVEMENT_OPTIONS = [
  { score: 1, label: 'Nadir', description: 'Bilek hareketi 10/dk altinda' },
  { score: 2, label: 'Sik (10+/dk)', description: 'Dakikada 10 veya daha fazla hareket' },
  { score: 3, label: 'Cok Sik (20+/dk)', description: 'Dakikada 20 veya daha fazla hareket' },
]

export const NECK_POSTURE_OPTIONS = [
  { score: 1, label: 'Neredeyse Notr', description: 'Boyun dik pozisyonda' },
  { score: 2, label: 'Ara Sira Bukuk/Donuk', description: 'Boyun zaman zaman yana egik veya donuk' },
  { score: 3, label: 'Surekli Bukuk/Donuk', description: 'Boyun surekli yana egik veya donuk' },
]

// Worker input labels
export const WEIGHT_OPTIONS = [
  { score: 1, label: 'Hafif (<5 kg)', description: '5 kg altinda agirlik' },
  { score: 2, label: 'Orta (5-10 kg)', description: '5 ile 10 kg arasi' },
  { score: 3, label: 'Agir (10-20 kg)', description: '10 ile 20 kg arasi' },
  { score: 4, label: 'Cok Agir (>20 kg)', description: '20 kg uzerinde agirlik' },
]

export const TASK_DURATION_OPTIONS = [
  { score: 1, label: '<2 saat', description: 'Gunde 2 saatten az' },
  { score: 2, label: '2-4 saat', description: 'Gunde 2 ile 4 saat arasi' },
  { score: 3, label: '>4 saat', description: 'Gunde 4 saatten fazla' },
]

export const FORCE_OPTIONS = [
  { score: 1, label: 'Dusuk', description: 'Hafif kuvvet uygulanir' },
  { score: 2, label: 'Orta', description: 'Orta derecede kuvvet uygulanir' },
  { score: 3, label: 'Yuksek', description: 'Guclu kuvvet uygulanir' },
]

export const VISUAL_DEMAND_OPTIONS = [
  { score: 1, label: 'Dusuk', description: 'Gorsel dikkat ihtiyaci dusuk' },
  { score: 2, label: 'Yuksek', description: 'Yuksek gorsel dikkat gerektiren is' },
]

export const EXPOSURE_OPTIONS = [
  { score: 1, label: 'Hic', description: 'Maruz kalmiyor' },
  { score: 2, label: '<1 saat/gun', description: 'Gunde 1 saatten az' },
  { score: 3, label: '1-4 saat/gun', description: 'Gunde 1-4 saat arasi' },
  { score: 4, label: '>4 saat/gun', description: 'Gunde 4 saatten fazla' },
]

export const PACE_OPTIONS = [
  { score: 1, label: 'Zor Degil', description: 'Is temposu rahat' },
  { score: 2, label: 'Bazen Zor', description: 'Is temposu bazen zorlayici' },
  { score: 3, label: 'Siklikla Zor', description: 'Is temposu genellikle zorlayici' },
]

export const STRESS_OPTIONS = [
  { score: 1, label: 'Stressiz', description: 'Is stresi dusuk' },
  { score: 2, label: 'Orta Stresli', description: 'Is orta derecede stresli' },
  { score: 3, label: 'Cok Stresli', description: 'Is cok stresli' },
]
