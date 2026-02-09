// Snook & Ciriello (1991) Liberty Mutual Manual Materials Handling Tables
// Reference: Snook, S.H. & Ciriello, V.M. (1991). The design of manual handling tasks:
// revised tables of maximum acceptable weights and forces. Ergonomics, 34(9), 1197-1213.
// ISO 11228-2:2007. Push/pull risk assessment.

export type TaskType = 'push' | 'pull' | 'carry' | 'lower'
export type Gender = 'male' | 'female'

export interface SnookInput {
  taskType: TaskType
  gender: Gender
  populationPercentile: 75 | 90
  // Push/Pull specific
  initialForce?: number  // N (for actual measurement)
  sustainedForce?: number  // N (for actual measurement)
  pushPullDistance?: number  // m
  handHeight?: number  // cm (from floor)
  frequencyPerMinute?: number  // tasks/minute
  // Carry specific
  carryWeight?: number  // kg
  carryDistance?: number  // m
  carryFrequency?: number  // carries/hour
  carryHandHeight?: number  // cm
  // Lower specific
  lowerWeight?: number  // kg
  floorToKnuckle?: number  // cm (lowering range)
  lowerFrequency?: number  // lifts/hour
}

export interface SnookResult {
  taskType: TaskType
  taskTypeLabel: string
  designLimit: number
  designLimitUnit: string
  actualValue: number
  actualValueUnit: string
  riskIndex: number
  riskLevel: string
  riskLevelKey: string
  acceptable: boolean
  recommendations: string[]
  parameters: { label: string; value: string }[]
}

// Liberty Mutual Design Limits (simplified lookup tables)
// Values represent maximum acceptable force/weight for the given percentile

// Push - Initial Force (N) - by hand height and frequency
// Simplified from Liberty Mutual Tables for 75th percentile female
const PUSH_INITIAL_FORCE: Record<string, Record<string, { male75: number; male90: number; female75: number; female90: number }>> = {
  // hand height ranges (cm): low (64-89), mid (89-114), high (114-144)
  // frequency: 1/min, 1/5min, 1/30min, 1/8hr
  'low': {
    '1/min': { male75: 200, male90: 160, female75: 140, female90: 110 },
    '1/5min': { male75: 240, male90: 190, female75: 170, female90: 130 },
    '1/30min': { male75: 290, male90: 230, female75: 200, female90: 160 },
    '1/8hr': { male75: 340, male90: 270, female75: 240, female90: 190 },
  },
  'mid': {
    '1/min': { male75: 220, male90: 180, female75: 150, female90: 120 },
    '1/5min': { male75: 260, male90: 210, female75: 180, female90: 140 },
    '1/30min': { male75: 310, male90: 250, female75: 220, female90: 170 },
    '1/8hr': { male75: 370, male90: 300, female75: 260, female90: 200 },
  },
  'high': {
    '1/min': { male75: 190, male90: 150, female75: 130, female90: 100 },
    '1/5min': { male75: 230, male90: 180, female75: 160, female90: 120 },
    '1/30min': { male75: 270, male90: 220, female75: 190, female90: 150 },
    '1/8hr': { male75: 320, male90: 260, female75: 220, female90: 170 },
  },
}

// Push - Sustained Force (N)
const PUSH_SUSTAINED_FORCE: Record<string, Record<string, { male75: number; male90: number; female75: number; female90: number }>> = {
  'low': {
    '1/min': { male75: 100, male90: 80, female75: 70, female90: 55 },
    '1/5min': { male75: 120, male90: 95, female75: 85, female90: 65 },
    '1/30min': { male75: 150, male90: 120, female75: 100, female90: 80 },
    '1/8hr': { male75: 170, male90: 140, female75: 120, female90: 95 },
  },
  'mid': {
    '1/min': { male75: 110, male90: 90, female75: 75, female90: 60 },
    '1/5min': { male75: 130, male90: 105, female75: 90, female90: 70 },
    '1/30min': { male75: 160, male90: 130, female75: 110, female90: 85 },
    '1/8hr': { male75: 190, male90: 150, female75: 130, female90: 100 },
  },
  'high': {
    '1/min': { male75: 95, male90: 75, female75: 65, female90: 50 },
    '1/5min': { male75: 115, male90: 90, female75: 80, female90: 60 },
    '1/30min': { male75: 140, male90: 110, female75: 95, female90: 75 },
    '1/8hr': { male75: 170, male90: 130, female75: 115, female90: 90 },
  },
}

// Carry - Maximum Acceptable Weight (kg) by distance and frequency
const CARRY_WEIGHT: Record<string, Record<string, { male75: number; male90: number; female75: number; female90: number }>> = {
  // distance ranges: short (2.1m), medium (4.3m), long (8.5m)
  'short': {
    '1/min': { male75: 19, male90: 15, female75: 15, female90: 11 },
    '1/5min': { male75: 25, male90: 20, female75: 19, female90: 14 },
    '1/30min': { male75: 31, male90: 25, female75: 23, female90: 17 },
    '1/8hr': { male75: 38, male90: 30, female75: 28, female90: 21 },
  },
  'medium': {
    '1/min': { male75: 16, male90: 13, female75: 13, female90: 10 },
    '1/5min': { male75: 21, male90: 17, female75: 16, female90: 12 },
    '1/30min': { male75: 27, male90: 21, female75: 20, female90: 15 },
    '1/8hr': { male75: 32, male90: 26, female75: 24, female90: 18 },
  },
  'long': {
    '1/min': { male75: 13, male90: 10, female75: 11, female90: 8 },
    '1/5min': { male75: 17, male90: 14, female75: 13, female90: 10 },
    '1/30min': { male75: 22, male90: 17, female75: 17, female90: 13 },
    '1/8hr': { male75: 26, male90: 21, female75: 20, female90: 15 },
  },
}

// Lowering - Maximum Acceptable Weight (kg)
const LOWER_WEIGHT: Record<string, Record<string, { male75: number; male90: number; female75: number; female90: number }>> = {
  // vertical range: knuckle_to_floor, shoulder_to_knuckle, above_shoulder
  'knuckle_to_floor': {
    '1/min': { male75: 18, male90: 14, female75: 12, female90: 9 },
    '1/5min': { male75: 22, male90: 17, female75: 15, female90: 11 },
    '1/30min': { male75: 28, male90: 22, female75: 19, female90: 14 },
    '1/8hr': { male75: 33, male90: 26, female75: 23, female90: 17 },
  },
  'shoulder_to_knuckle': {
    '1/min': { male75: 20, male90: 16, female75: 14, female90: 10 },
    '1/5min': { male75: 25, male90: 20, female75: 17, female90: 13 },
    '1/30min': { male75: 31, male90: 25, female75: 22, female90: 16 },
    '1/8hr': { male75: 37, male90: 30, female75: 26, female90: 20 },
  },
  'above_shoulder': {
    '1/min': { male75: 15, male90: 12, female75: 10, female90: 7 },
    '1/5min': { male75: 19, male90: 15, female75: 13, female90: 9 },
    '1/30min': { male75: 24, male90: 19, female75: 16, female90: 12 },
    '1/8hr': { male75: 28, male90: 22, female75: 19, female90: 14 },
  },
}

function getHandHeightCategory(height: number): string {
  if (height < 89) return 'low'
  if (height < 114) return 'mid'
  return 'high'
}

function getFrequencyCategory(freq: number): string {
  if (freq >= 1) return '1/min'
  if (freq >= 0.2) return '1/5min'
  if (freq >= 0.033) return '1/30min'
  return '1/8hr'
}

function getCarryDistanceCategory(distance: number): string {
  if (distance <= 3) return 'short'
  if (distance <= 6) return 'medium'
  return 'long'
}

function getLowerRangeCategory(height: number): string {
  if (height <= 75) return 'knuckle_to_floor'
  if (height <= 135) return 'shoulder_to_knuckle'
  return 'above_shoulder'
}

function lookupValue(
  table: Record<string, Record<string, { male75: number; male90: number; female75: number; female90: number }>>,
  category1: string,
  category2: string,
  gender: Gender,
  percentile: 75 | 90
): number {
  const key = `${gender}${percentile}` as 'male75' | 'male90' | 'female75' | 'female90'
  return table[category1]?.[category2]?.[key] ?? 0
}

function getRiskLevel(ri: number): { level: string; key: string } {
  if (ri <= 0.75) return { level: 'Kabul Edilebilir', key: 'low' }
  if (ri <= 1.0) return { level: 'Dikkatli Olunmali', key: 'medium' }
  if (ri <= 1.5) return { level: 'Risk Var', key: 'high' }
  return { level: 'Yuksek Risk', key: 'very_high' }
}

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  push: 'Itme',
  pull: 'Cekme',
  carry: 'Tasima',
  lower: 'Indirme',
}

export function calculateSnook(input: SnookInput): SnookResult {
  const { taskType, gender, populationPercentile } = input
  let designLimit = 0
  let designLimitUnit = ''
  let actualValue = 0
  let actualValueUnit = ''
  const parameters: { label: string; value: string }[] = []
  const recommendations: string[] = []

  parameters.push({ label: 'Gorev Tipi', value: TASK_TYPE_LABELS[taskType] })
  parameters.push({ label: 'Cinsiyet', value: gender === 'male' ? 'Erkek' : 'Kadin' })
  parameters.push({ label: 'Nufus Yuzdeligi', value: `%${populationPercentile}` })

  switch (taskType) {
    case 'push':
    case 'pull': {
      const handHeight = input.handHeight ?? 100
      const freq = input.frequencyPerMinute ?? 0.2
      const heightCat = getHandHeightCategory(handHeight)
      const freqCat = getFrequencyCategory(freq)

      const table = taskType === 'push' ? PUSH_INITIAL_FORCE : PUSH_INITIAL_FORCE
      designLimit = lookupValue(table, heightCat, freqCat, gender, populationPercentile)
      designLimitUnit = 'N'

      actualValue = input.initialForce ?? 0
      actualValueUnit = 'N'

      parameters.push({ label: 'El Yuksekligi', value: `${handHeight} cm` })
      parameters.push({ label: 'Frekans', value: `${freq} gorev/dk` })
      parameters.push({ label: 'Mesafe', value: `${input.pushPullDistance ?? 0} m` })
      parameters.push({ label: `${taskType === 'push' ? 'Itme' : 'Cekme'} Kuvveti (Baslangic)`, value: `${actualValue} N` })

      if (input.sustainedForce) {
        const sustainedLimit = lookupValue(PUSH_SUSTAINED_FORCE, heightCat, freqCat, gender, populationPercentile)
        const sustainedRI = input.sustainedForce / sustainedLimit
        parameters.push({ label: 'Surekli Kuvvet', value: `${input.sustainedForce} N` })
        parameters.push({ label: 'Surekli Kuvvet Limiti', value: `${sustainedLimit} N` })
        parameters.push({ label: 'Surekli Kuvvet RI', value: sustainedRI.toFixed(2) })

        if (sustainedRI > 1.0) {
          recommendations.push('Surekli kuvvet tasarim limitini asiyor. El arabasi lastikleri kontrol edilmeli, zemin yuzey kalitesi iyilestirilmeli.')
        }
      }
      break
    }

    case 'carry': {
      const distance = input.carryDistance ?? 4
      const freq = input.carryFrequency ? input.carryFrequency / 60 : 0.2
      const distCat = getCarryDistanceCategory(distance)
      const freqCat = getFrequencyCategory(freq)

      designLimit = lookupValue(CARRY_WEIGHT, distCat, freqCat, gender, populationPercentile)
      designLimitUnit = 'kg'

      actualValue = input.carryWeight ?? 0
      actualValueUnit = 'kg'

      parameters.push({ label: 'Tasima Mesafesi', value: `${distance} m` })
      parameters.push({ label: 'Frekans', value: `${input.carryFrequency ?? 12} tasima/saat` })
      parameters.push({ label: 'El Yuksekligi', value: `${input.carryHandHeight ?? 75} cm` })
      parameters.push({ label: 'Tasima Agirligi', value: `${actualValue} kg` })
      break
    }

    case 'lower': {
      const floorToKnuckle = input.floorToKnuckle ?? 75
      const freq = input.lowerFrequency ? input.lowerFrequency / 60 : 0.2
      const rangeCat = getLowerRangeCategory(floorToKnuckle)
      const freqCat = getFrequencyCategory(freq)

      designLimit = lookupValue(LOWER_WEIGHT, rangeCat, freqCat, gender, populationPercentile)
      designLimitUnit = 'kg'

      actualValue = input.lowerWeight ?? 0
      actualValueUnit = 'kg'

      parameters.push({ label: 'Indirme Yuksekligi', value: `${floorToKnuckle} cm` })
      parameters.push({ label: 'Frekans', value: `${input.lowerFrequency ?? 12} indirme/saat` })
      parameters.push({ label: 'Indirme Agirligi', value: `${actualValue} kg` })
      break
    }
  }

  const riskIndex = designLimit > 0 ? actualValue / designLimit : 0
  const { level, key } = getRiskLevel(riskIndex)

  parameters.push({ label: 'Tasarim Limiti', value: `${designLimit} ${designLimitUnit}` })
  parameters.push({ label: 'Risk Indeksi (RI)', value: riskIndex.toFixed(2) })

  // Generate recommendations
  if (riskIndex > 1.0) {
    if (taskType === 'push' || taskType === 'pull') {
      recommendations.push('Uygulanan kuvvet tasarim limitini asiyor. Mekanik yardimci ekipman (motorlu palet jaki, konveyor) kullanilmali.')
      recommendations.push('El arabasi/arac bakimi yapilmali, tekerlek durumu kontrol edilmeli.')
      recommendations.push('Zemin yuzeyinin duz ve temiz oldugu dogrulanmali.')
    }
    if (taskType === 'carry') {
      recommendations.push('Tasima agirligi tasarim limitini asiyor. Yuk bolunmeli veya mekanik tasima araci kullanilmali.')
      recommendations.push('Tasima mesafesi kisaltilmali, depo yerlesimi optimize edilmeli.')
    }
    if (taskType === 'lower') {
      recommendations.push('Indirme agirligi tasarim limitini asiyor. Mekanik asist veya ayarlanabilir platform kullanilmali.')
      recommendations.push('Indirme yuksekligi optimize edilmeli (bel-omuz arasi ideal).')
    }
    recommendations.push('Is rotasyonu ile maruziyeti suresi sinirlandirilmali.')
    recommendations.push('Calisan egitim programina dahil edilmeli.')
  } else if (riskIndex > 0.75) {
    recommendations.push('Risk sinir degere yakin. Gorev izlenmeli ve iyilestirme firsatlari aranmali.')
    recommendations.push('Calisanin fiziksel kapasite durumu degerlendirilmeli.')
  } else {
    recommendations.push('Mevcut kosullar kabul edilebilir duzeyde.')
    recommendations.push('Periyodik izleme devam ettirilmeli.')
  }

  return {
    taskType,
    taskTypeLabel: TASK_TYPE_LABELS[taskType],
    designLimit,
    designLimitUnit,
    actualValue,
    actualValueUnit,
    riskIndex,
    riskLevel: level,
    riskLevelKey: key,
    acceptable: riskIndex <= 1.0,
    recommendations,
    parameters,
  }
}
