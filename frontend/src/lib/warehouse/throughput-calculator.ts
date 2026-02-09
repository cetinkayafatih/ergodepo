// Warehouse Throughput Calculator
// Estimates hourly and daily order picking capacity considering
// layout, workforce, picking policy, and ergonomic constraints.

export interface ThroughputInput {
  // Warehouse dimensions
  warehouseWidth: number // meters
  warehouseLength: number // meters
  // Layout
  aisleCount: number
  aisleLength: number // meters (usually close to warehouseLength)
  aisleWidth: number // meters (typically 2-3m)
  // Workforce
  workerCount: number
  avgWalkingSpeed: number // m/s (typically 0.8-1.2)
  // Picking
  avgPickTimeSeconds: number // seconds per pick (typically 10-20)
  avgItemsPerOrder: number
  // Ergonomic constraints
  avgLiftingIndex: number // NIOSH LI
  breakMinutesPerHour: number // ergonomic rest minutes per hour
  // Picking policy
  pickingPolicy: 'sshape' | 'return' | 'midpoint' | 'optimal'
}

export interface ThroughputResult {
  // Capacity
  picksPerHourPerWorker: number
  ordersPerHourPerWorker: number
  totalOrdersPerHour: number
  totalOrdersPerDay: number // 8-hour shift
  // Time breakdown
  avgWalkingTimePerOrder: number // seconds
  avgPickingTimePerOrder: number // seconds
  avgTotalTimePerOrder: number // seconds
  // Bottleneck analysis
  walkingPercent: number
  pickingPercent: number
  restPercent: number
  bottleneck: string
  // Ergonomic impact
  ergoCapacityLossPercent: number // capacity loss due to breaks
  effectiveMinutesPerHour: number
  // Recommendations
  recommendations: string[]
}

/**
 * Estimate average walking distance per order based on picking policy.
 * Uses simplified models for each policy.
 */
function estimateWalkingDistance(
  aisleCount: number,
  aisleLength: number,
  aisleWidth: number,
  avgItemsPerOrder: number,
  policy: string,
): number {
  // Estimate how many aisles an order visits
  const aislesVisited = Math.min(avgItemsPerOrder, aisleCount)
  const crossAisleDistance = aisleCount * aisleWidth

  switch (policy) {
    case 'sshape':
      // Traverse entire visited aisles
      return aislesVisited * aisleLength + crossAisleDistance
    case 'return':
      // Enter and return from each aisle (average half aisle)
      return aislesVisited * aisleLength + crossAisleDistance
    case 'midpoint':
      // Enter from both ends, meet in middle (average 3/4 of S-shape)
      return aislesVisited * aisleLength * 0.75 + crossAisleDistance
    case 'optimal':
      // Best case: about 60-70% of S-shape
      return aislesVisited * aisleLength * 0.65 + crossAisleDistance * 0.8
    default:
      return aislesVisited * aisleLength + crossAisleDistance
  }
}

const POLICY_LABELS: Record<string, string> = {
  sshape: 'S-Shape',
  return: 'Return',
  midpoint: 'Midpoint',
  optimal: 'Optimal',
}

export function calculateThroughput(input: ThroughputInput): ThroughputResult {
  // Effective working time per hour
  const effectiveMinutes = 60 - input.breakMinutesPerHour
  const effectiveSeconds = effectiveMinutes * 60
  const ergoCapacityLoss = (input.breakMinutesPerHour / 60) * 100

  // Walking distance per order
  const walkingDistancePerOrder = estimateWalkingDistance(
    input.aisleCount,
    input.aisleLength,
    input.aisleWidth,
    input.avgItemsPerOrder,
    input.pickingPolicy,
  )

  // Walking time per order
  const walkingTimePerOrder = input.avgWalkingSpeed > 0
    ? walkingDistancePerOrder / input.avgWalkingSpeed
    : 0

  // Picking time per order
  const pickingTimePerOrder = input.avgPickTimeSeconds * input.avgItemsPerOrder

  // Ergonomic penalty: if LI > 1, picking time increases
  const ergoPickPenalty = input.avgLiftingIndex > 1
    ? 1 + (input.avgLiftingIndex - 1) * 0.15 // 15% slower per LI unit above 1
    : 1.0
  const adjustedPickingTime = pickingTimePerOrder * ergoPickPenalty

  // Total time per order
  const totalTimePerOrder = walkingTimePerOrder + adjustedPickingTime

  // Capacity calculations
  const ordersPerHourPerWorker = totalTimePerOrder > 0
    ? Math.floor(effectiveSeconds / totalTimePerOrder)
    : 0
  const picksPerHourPerWorker = ordersPerHourPerWorker * input.avgItemsPerOrder
  const totalOrdersPerHour = ordersPerHourPerWorker * input.workerCount
  const totalOrdersPerDay = totalOrdersPerHour * 8 // 8-hour shift

  // Time breakdown percentages
  const totalCycleTime = walkingTimePerOrder + adjustedPickingTime + (input.breakMinutesPerHour * 60 / Math.max(ordersPerHourPerWorker, 1))
  const walkingPercent = totalCycleTime > 0 ? Math.round((walkingTimePerOrder / totalCycleTime) * 100) : 0
  const pickingPercent = totalCycleTime > 0 ? Math.round((adjustedPickingTime / totalCycleTime) * 100) : 0
  const restPercent = 100 - walkingPercent - pickingPercent

  // Bottleneck determination
  let bottleneck: string
  if (walkingPercent > pickingPercent && walkingPercent > restPercent) {
    bottleneck = 'Yurume mesafesi (layout optimizasyonu onerilir)'
  } else if (pickingPercent > walkingPercent && pickingPercent > restPercent) {
    bottleneck = 'Toplama suresi (otomasyona veya ergonomik iyilestirme dusunulmeli)'
  } else {
    bottleneck = 'Ergonomik molalar (is tasarimi gozden gecirilmeli)'
  }

  // Recommendations
  const recommendations: string[] = []
  if (walkingPercent > 50) {
    recommendations.push('Yurume suresi calisma suresinin %50\'sinden fazla. Slotting optimizasyonu veya daha verimli toplama politikasi (Midpoint/Optimal) dusunun.')
  }
  if (input.avgLiftingIndex > 1.5) {
    recommendations.push(`NIOSH Kaldirma Indeksi (${input.avgLiftingIndex}) yuksek. Agir urunleri golden zone\'a yerlestirecek slotting optimizasyonu onerilir.`)
  }
  if (input.breakMinutesPerHour > 10) {
    recommendations.push('Ergonomik mola suresi yuksek. Is istasyonu tasarimi ve yardimci ekipman kullanimi ile mola ihtiyaci azaltilabilir.')
  }
  if (ordersPerHourPerWorker < 10) {
    recommendations.push('Calisan basina saat kapasitesi dusuk. Batch toplama veya zone picking stratejisi deneyin.')
  }
  if (recommendations.length === 0) {
    recommendations.push('Sistem verimli calisiyor. Mevcut parametrelerle iyi bir denge saglanmis.')
  }

  return {
    picksPerHourPerWorker,
    ordersPerHourPerWorker,
    totalOrdersPerHour,
    totalOrdersPerDay,
    avgWalkingTimePerOrder: Math.round(walkingTimePerOrder * 10) / 10,
    avgPickingTimePerOrder: Math.round(adjustedPickingTime * 10) / 10,
    avgTotalTimePerOrder: Math.round(totalTimePerOrder * 10) / 10,
    walkingPercent,
    pickingPercent,
    restPercent,
    bottleneck,
    ergoCapacityLossPercent: Math.round(ergoCapacityLoss * 10) / 10,
    effectiveMinutesPerHour: effectiveMinutes,
    recommendations,
  }
}

export { POLICY_LABELS }
