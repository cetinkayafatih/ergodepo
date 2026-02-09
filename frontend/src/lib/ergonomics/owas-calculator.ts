// OWAS (Ovako Working Posture Analysis System) Calculator
// Based on: Karhu, O. et al. (1977). Applied Ergonomics, 8(4), 199-201.
// Full 252-combination lookup table for 4 action categories.

// OWAS Action Categories:
// 1 = Normal, no action needed
// 2 = Slightly harmful, corrective measures in the near future
// 3 = Distinctly harmful, corrective measures as soon as possible
// 4 = Extremely harmful, corrective measures immediately

// OWAS Lookup Table: [back][arms][legs][load] -> action category
// Back: 1-4, Arms: 1-3, Legs: 1-7, Load: 1-3
const OWAS_TABLE: number[][][][] = [
  // Back 1 (straight)
  [
    // Arms 1 (both below shoulder)
    [[1,1,1],[1,1,1],[1,1,1],[1,2,2],[1,2,2],[1,2,2],[1,2,2]],
    // Arms 2 (one above shoulder)
    [[1,1,1],[1,1,1],[1,1,1],[1,2,2],[1,2,2],[1,2,2],[1,2,2]],
    // Arms 3 (both above shoulder)
    [[1,1,1],[1,1,1],[1,1,1],[1,2,2],[1,2,2],[1,2,2],[1,2,2]],
  ],
  // Back 2 (bent forward)
  [
    // Arms 1
    [[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3]],
    // Arms 2
    [[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3]],
    // Arms 3
    [[2,2,3],[2,2,3],[2,3,3],[2,3,3],[2,3,3],[2,3,3],[2,3,3]],
  ],
  // Back 3 (twisted/side bent)
  [
    // Arms 1
    [[1,1,1],[1,1,2],[2,2,3],[2,2,3],[2,2,3],[2,2,3],[2,2,3]],
    // Arms 2
    [[1,1,2],[2,2,2],[2,2,3],[2,2,3],[2,2,3],[2,3,3],[2,3,3]],
    // Arms 3
    [[2,2,3],[2,2,3],[2,3,3],[2,3,3],[3,3,4],[3,3,4],[3,3,4]],
  ],
  // Back 4 (bent and twisted)
  [
    // Arms 1
    [[2,3,3],[2,3,3],[2,3,3],[3,3,4],[3,3,4],[3,3,4],[3,3,4]],
    // Arms 2
    [[2,3,3],[3,3,3],[3,3,4],[3,3,4],[3,4,4],[3,4,4],[3,4,4]],
    // Arms 3
    [[3,3,4],[3,3,4],[3,4,4],[3,4,4],[4,4,4],[4,4,4],[4,4,4]],
  ],
]

export interface OWASInput {
  backPosition: number   // 1-4
  armPosition: number    // 1-3
  legPosition: number    // 1-7
  loadForce: number      // 1-3
}

export interface OWASResult {
  actionCategory: number  // 1-4
  actionLabel: string
  actionDescription: string
  riskLevel: string
  riskLevelKey: string
  backLabel: string
  armLabel: string
  legLabel: string
  loadLabel: string
}

export function calculateOWAS(input: OWASInput): OWASResult {
  const back = Math.max(1, Math.min(4, input.backPosition)) - 1
  const arms = Math.max(1, Math.min(3, input.armPosition)) - 1
  const legs = Math.max(1, Math.min(7, input.legPosition)) - 1
  const load = Math.max(1, Math.min(3, input.loadForce)) - 1

  const actionCategory = OWAS_TABLE[back][arms][legs][load]

  let actionLabel: string
  let actionDescription: string
  let riskLevel: string
  let riskLevelKey: string

  switch (actionCategory) {
    case 1:
      actionLabel = 'Aksiyon Kategorisi 1'
      actionDescription = 'Normal postuur, duzeltici onlem gerekli degil.'
      riskLevel = 'Dusuk'
      riskLevelKey = 'low'
      break
    case 2:
      actionLabel = 'Aksiyon Kategorisi 2'
      actionDescription = 'Hafif zararli postuur, yakin gelecekte duzeltici onlem alinmali.'
      riskLevel = 'Orta'
      riskLevelKey = 'medium'
      break
    case 3:
      actionLabel = 'Aksiyon Kategorisi 3'
      actionDescription = 'Belirgin zararli postuur, en kisa surede duzeltici onlem alinmali.'
      riskLevel = 'Yuksek'
      riskLevelKey = 'high'
      break
    case 4:
    default:
      actionLabel = 'Aksiyon Kategorisi 4'
      actionDescription = 'Son derece zararli postuur, derhal duzeltici onlem alinmali.'
      riskLevel = 'Cok Yuksek'
      riskLevelKey = 'very_high'
      break
  }

  return {
    actionCategory,
    actionLabel,
    actionDescription,
    riskLevel,
    riskLevelKey,
    backLabel: BACK_POSITIONS[input.backPosition - 1]?.label ?? '',
    armLabel: ARM_POSITIONS[input.armPosition - 1]?.label ?? '',
    legLabel: LEG_POSITIONS[input.legPosition - 1]?.label ?? '',
    loadLabel: LOAD_FORCE_OPTIONS[input.loadForce - 1]?.label ?? '',
  }
}

export const BACK_POSITIONS = [
  { score: 1, label: 'Duz (Dik)', description: 'Sirt dik pozisyonda' },
  { score: 2, label: 'One Egilmis', description: 'Sirt one dogru egilmis' },
  { score: 3, label: 'Burulmus/Yana Egilmis', description: 'Sirt burulmus veya yana egilmis' },
  { score: 4, label: 'Egilmis + Burulmus', description: 'Sirt hem one egilmis hem burulmus/yana egilmis' },
]

export const ARM_POSITIONS = [
  { score: 1, label: 'Her Iki Kol Omuz Altinda', description: 'Kollar omuz seviyesinin altinda' },
  { score: 2, label: 'Bir Kol Omuz Ustunde', description: 'Bir kol omuz seviyesinin ustunde' },
  { score: 3, label: 'Her Iki Kol Omuz Ustunde', description: 'Her iki kol omuz seviyesinin ustunde' },
]

export const LEG_POSITIONS = [
  { score: 1, label: 'Oturma', description: 'Oturarak calisma' },
  { score: 2, label: 'Duz Ayakta', description: 'Her iki bacak uzerinde dik ayakta' },
  { score: 3, label: 'Tek Bacak Duz', description: 'Tek bacak uzerinde agirlik, diger diz duz' },
  { score: 4, label: 'Her Iki Diz Bukuk', description: 'Her iki diz bukuk durumda ayakta' },
  { score: 5, label: 'Tek Diz Bukuk', description: 'Tek diz bukuk durumda ayakta' },
  { score: 6, label: 'Dizustu/Cokme', description: 'Tek veya her iki diz uzerinde' },
  { score: 7, label: 'Yurume/Hareket', description: 'Yuruyerek veya hareket halinde' },
]

export const LOAD_FORCE_OPTIONS = [
  { score: 1, label: '<10 kg', description: 'Hafif yuk veya dusuk kuvvet' },
  { score: 2, label: '10-20 kg', description: 'Orta yuk veya kuvvet' },
  { score: 3, label: '>20 kg', description: 'Agir yuk veya yuksek kuvvet' },
]
