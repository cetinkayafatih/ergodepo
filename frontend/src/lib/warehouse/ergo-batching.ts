// Ergo-Aware Order Batching Algorithm
// Considers NIOSH RWL, cumulative weight, lifting frequency, and weight homogeneity
// when grouping orders into batches.
// Reference: De Koster, R. et al. (2007) + ISO 11228-1:2003

export interface BatchItem {
  orderId: string
  productName: string
  weight: number // kg
  locationX: number
  locationY: number
  shelfLevel: number // 1-5
  quantity: number
}

export interface Batch {
  batchId: number
  items: BatchItem[]
  totalWeight: number
  totalItems: number
  liftCount: number
  ergoScore: number // 0-100, lower is better
  walkingDistance: number
}

export interface BatchingResult {
  batches: Batch[]
  totalBatches: number
  avgErgoScore: number
  totalWalkingDistance: number
  totalLifts: number
  recommendation: string
}

/**
 * Calculate ergonomic score for a batch (0-100, lower is better).
 * Considers: weight homogeneity, shelf level distribution, total weight.
 */
function calculateBatchErgoScore(items: BatchItem[], maxBatchWeight: number): number {
  if (items.length === 0) return 0

  const weights = items.map((item) => item.weight * item.quantity)
  const totalWeight = weights.reduce((a, b) => a + b, 0)

  // Weight factor: total weight vs RWL (23kg NIOSH constant)
  const weightRatio = totalWeight / maxBatchWeight
  const weightScore = Math.min(weightRatio * 40, 40) // 0-40 points

  // Shelf level factor: items far from golden zone (2-3) are worse
  const levelScores = items.map((item) => {
    const deviation = Math.abs(item.shelfLevel - 2.5)
    return deviation * 5 // 0-12.5 per item
  })
  const avgLevelScore = levelScores.reduce((a, b) => a + b, 0) / items.length
  const levelFactor = Math.min(avgLevelScore, 30) // 0-30 points

  // Weight homogeneity: coefficient of variation
  const meanWeight = weights.reduce((a, b) => a + b, 0) / weights.length
  const variance = weights.reduce((sum, w) => sum + (w - meanWeight) ** 2, 0) / weights.length
  const cv = meanWeight > 0 ? Math.sqrt(variance) / meanWeight : 0
  const homogeneityScore = Math.min(cv * 20, 20) // 0-20 points

  // Lifting frequency factor
  const liftCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const liftScore = Math.min((liftCount / 15) * 10, 10) // 0-10 points

  return Math.round(weightScore + levelFactor + homogeneityScore + liftScore)
}

/**
 * Calculate Manhattan walking distance for batch items.
 */
function calculateWalkingDistance(items: BatchItem[]): number {
  if (items.length <= 1) return 0

  let distance = 0
  // Sort by location for nearest-neighbor approximation
  const sorted = [...items].sort((a, b) => a.locationX - b.locationX || a.locationY - b.locationY)

  for (let i = 1; i < sorted.length; i++) {
    distance +=
      Math.abs(sorted[i].locationX - sorted[i - 1].locationX) +
      Math.abs(sorted[i].locationY - sorted[i - 1].locationY)
  }

  // Return trip from last item to start area (0,0)
  const last = sorted[sorted.length - 1]
  distance += Math.abs(last.locationX) + Math.abs(last.locationY)

  return Math.round(distance * 100) / 100
}

/**
 * Ergo-Aware Order Batching.
 * Groups items into batches while respecting ergonomic constraints.
 */
export function ergoBatching(
  items: BatchItem[],
  maxBatchWeight: number = 23,
  maxItemsPerBatch: number = 10,
): BatchingResult {
  if (items.length === 0) {
    return {
      batches: [],
      totalBatches: 0,
      avgErgoScore: 0,
      totalWalkingDistance: 0,
      totalLifts: 0,
      recommendation: 'Siparis bulunamadi.',
    }
  }

  // Sort items by weight (heaviest first) for better distribution
  const sortedItems = [...items].sort((a, b) => b.weight - a.weight)

  const batches: Batch[] = []
  const assigned = new Set<number>()

  while (assigned.size < sortedItems.length) {
    const batch: BatchItem[] = []
    let batchWeight = 0
    let batchItems = 0

    for (let i = 0; i < sortedItems.length; i++) {
      if (assigned.has(i)) continue

      const item = sortedItems[i]
      const itemWeight = item.weight * item.quantity

      if (
        batchWeight + itemWeight <= maxBatchWeight &&
        batchItems + item.quantity <= maxItemsPerBatch
      ) {
        batch.push(item)
        batchWeight += itemWeight
        batchItems += item.quantity
        assigned.add(i)
      }
    }

    // If no items were added (all remaining are too heavy), force add one
    if (batch.length === 0) {
      for (let i = 0; i < sortedItems.length; i++) {
        if (!assigned.has(i)) {
          batch.push(sortedItems[i])
          assigned.add(i)
          break
        }
      }
    }

    const batchId = batches.length + 1
    const totalWeight = batch.reduce((sum, item) => sum + item.weight * item.quantity, 0)
    const totalItems = batch.reduce((sum, item) => sum + item.quantity, 0)
    const liftCount = totalItems
    const ergoScore = calculateBatchErgoScore(batch, maxBatchWeight)
    const walkingDistance = calculateWalkingDistance(batch)

    batches.push({
      batchId,
      items: batch,
      totalWeight: Math.round(totalWeight * 100) / 100,
      totalItems,
      liftCount,
      ergoScore,
      walkingDistance,
    })
  }

  const totalWalkingDistance = batches.reduce((sum, b) => sum + b.walkingDistance, 0)
  const totalLifts = batches.reduce((sum, b) => sum + b.liftCount, 0)
  const avgErgoScore = batches.length > 0
    ? Math.round(batches.reduce((sum, b) => sum + b.ergoScore, 0) / batches.length)
    : 0

  let recommendation: string
  if (avgErgoScore < 30) {
    recommendation = 'Batch dagilimlari ergonomik acidan iyi. Mevcut yapiyi koruyabilirsiniz.'
  } else if (avgErgoScore < 50) {
    recommendation = 'Orta seviye ergonomik yuk. Agir urunlerin batch basina dagilimini gozden gecirin.'
  } else if (avgErgoScore < 70) {
    recommendation = 'Yuksek ergonomik yuk. Batch basina agirlik sinirini dusurun veya calisan sayisini artirin.'
  } else {
    recommendation = 'Cok yuksek ergonomik yuk. Acil iyilestirme gerekli. Mekanize cozumler dusunulmeli.'
  }

  return {
    batches,
    totalBatches: batches.length,
    avgErgoScore,
    totalWalkingDistance: Math.round(totalWalkingDistance * 100) / 100,
    totalLifts,
    recommendation,
  }
}
