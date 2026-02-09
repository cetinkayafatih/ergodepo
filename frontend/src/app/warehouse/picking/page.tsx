'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, Trash2, Navigation, BarChart3 } from 'lucide-react'

interface OrderItem {
  id: string
  productName: string
  quantity: number
  location: string
}

interface Waypoint {
  step: number
  location: string
  product: string
  action: string
  x: number
  y: number
  distance?: number
  cumulativeDistance?: number
}

interface RouteMetrics {
  totalDistance: number
  estimatedTime: number
  ergonomicScore: number
  stepCount: number
}

interface ComparisonResult {
  policy: string
  policyName: string
  metrics: RouteMetrics
}

type RoutingPolicy = 'nearest-neighbor' | 's-shape' | 'return' | 'midpoint' | 'largest-gap'

const LOCATIONS = ['A1-01', 'A1-02', 'A2-01', 'A2-02', 'B1-01', 'B1-02', 'B2-01', 'B2-02', 'C1-01', 'C1-02', 'C2-01', 'C2-02']

const DEMO_ITEMS: OrderItem[] = [
  { id: '1', productName: 'Erkek Pamuklu Corap', quantity: 50, location: 'A1-01' },
  { id: '2', productName: 'Kadin Bambu Corap', quantity: 30, location: 'B1-02' },
  { id: '3', productName: 'Cocuk Spor Corap', quantity: 25, location: 'A2-01' },
  { id: '4', productName: 'Termal Kis Corabi', quantity: 20, location: 'C1-01' },
]

const ROUTING_POLICIES = [
  { value: 'nearest-neighbor', label: 'En Yakin Komsu (Nearest Neighbor)' },
  { value: 's-shape', label: 'S-Seklinde (S-Shape Traversal)' },
  { value: 'return', label: 'Donus Politikasi (Return Policy)' },
  { value: 'midpoint', label: 'Orta Nokta (Midpoint Policy)' },
  { value: 'largest-gap', label: 'En Buyuk Bosluk (Largest Gap)' },
]

// Simple location to grid mapping
const locationToGrid = (location: string): { x: number; y: number } => {
  const aisle = location.charAt(0)
  const rack = parseInt(location.charAt(1))
  const shelf = parseInt(location.split('-')[1])

  const aisleX = aisle === 'A' ? 3 : aisle === 'B' ? 10 : 17
  const rackY = rack * 4 + shelf

  return { x: aisleX, y: rackY }
}

// Manhattan distance helper
const manhattanDistance = (p1: { x: number; y: number }, p2: { x: number; y: number }): number => {
  return Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y)
}

// Group items by aisle
interface AisleGroup {
  aisle: string
  aisleX: number
  items: OrderItem[]
}

const groupByAisle = (items: OrderItem[]): AisleGroup[] => {
  const groups = new Map<string, OrderItem[]>()

  items.forEach(item => {
    const aisle = item.location.charAt(0)
    if (!groups.has(aisle)) {
      groups.set(aisle, [])
    }
    groups.get(aisle)!.push(item)
  })

  return Array.from(groups.entries())
    .map(([aisle, items]) => ({
      aisle,
      aisleX: aisle === 'A' ? 3 : aisle === 'B' ? 10 : 17,
      items: items.sort((a, b) => {
        const posA = locationToGrid(a.location)
        const posB = locationToGrid(b.location)
        return posA.y - posB.y
      })
    }))
    .sort((a, b) => a.aisleX - b.aisleX)
}

// Routing Algorithm 1: Nearest Neighbor (existing)
const nearestNeighborRoute = (items: OrderItem[]): Waypoint[] => {
  const waypoints: Waypoint[] = []
  const visited = new Set<string>()
  let currentPos = { x: 1, y: 1 }

  waypoints.push({
    step: 1,
    location: 'BASLANGIC',
    product: '-',
    action: 'Baslangic noktasi',
    x: 1,
    y: 1,
  })

  let step = 2
  while (visited.size < items.length) {
    let nearest: OrderItem | null = null
    let nearestDistance = Infinity

    for (const item of items) {
      if (visited.has(item.id)) continue

      const pos = locationToGrid(item.location)
      const distance = manhattanDistance(pos, currentPos)

      if (distance < nearestDistance) {
        nearestDistance = distance
        nearest = item
      }
    }

    if (!nearest) break

    const pos = locationToGrid(nearest.location)
    waypoints.push({
      step,
      location: nearest.location,
      product: nearest.productName,
      action: `${nearest.quantity} adet topla`,
      x: pos.x,
      y: pos.y,
    })

    visited.add(nearest.id)
    currentPos = pos
    step++
  }

  waypoints.push({
    step,
    location: 'PAKETLEME',
    product: '-',
    action: 'Paketleme alanina git',
    x: 1,
    y: 14,
  })

  return waypoints
}

// Routing Algorithm 2: S-Shape
const sShapeRoute = (items: OrderItem[]): Waypoint[] => {
  const waypoints: Waypoint[] = []
  const aisleGroups = groupByAisle(items)
  let currentPos = { x: 1, y: 1 }
  let step = 1

  waypoints.push({
    step: step++,
    location: 'BASLANGIC',
    product: '-',
    action: 'Baslangic noktasi',
    x: currentPos.x,
    y: currentPos.y,
  })

  aisleGroups.forEach((group, aisleIndex) => {
    const sortedItems = aisleIndex % 2 === 0
      ? group.items // Even: top to bottom
      : [...group.items].reverse() // Odd: bottom to top

    sortedItems.forEach(item => {
      const pos = locationToGrid(item.location)
      waypoints.push({
        step: step++,
        location: item.location,
        product: item.productName,
        action: `${item.quantity} adet topla`,
        x: pos.x,
        y: pos.y,
      })
      currentPos = pos
    })
  })

  waypoints.push({
    step: step++,
    location: 'PAKETLEME',
    product: '-',
    action: 'Paketleme alanina git',
    x: 1,
    y: 14,
  })

  return waypoints
}

// Routing Algorithm 3: Return Policy
const returnRoute = (items: OrderItem[]): Waypoint[] => {
  const waypoints: Waypoint[] = []
  const aisleGroups = groupByAisle(items)
  let currentPos = { x: 1, y: 1 }
  let step = 1

  waypoints.push({
    step: step++,
    location: 'BASLANGIC',
    product: '-',
    action: 'Baslangic noktasi',
    x: currentPos.x,
    y: currentPos.y,
  })

  aisleGroups.forEach(group => {
    // Enter from front, go to farthest, collect all items, return
    group.items.forEach(item => {
      const pos = locationToGrid(item.location)
      waypoints.push({
        step: step++,
        location: item.location,
        product: item.productName,
        action: `${item.quantity} adet topla`,
        x: pos.x,
        y: pos.y,
      })
      currentPos = pos
    })
  })

  waypoints.push({
    step: step++,
    location: 'PAKETLEME',
    product: '-',
    action: 'Paketleme alanina git',
    x: 1,
    y: 14,
  })

  return waypoints
}

// Routing Algorithm 4: Midpoint Policy
const midpointRoute = (items: OrderItem[]): Waypoint[] => {
  const waypoints: Waypoint[] = []
  const aisleGroups = groupByAisle(items)
  let currentPos = { x: 1, y: 1 }
  let step = 1
  const MIDPOINT_Y = 7.5

  waypoints.push({
    step: step++,
    location: 'BASLANGIC',
    product: '-',
    action: 'Baslangic noktasi',
    x: currentPos.x,
    y: currentPos.y,
  })

  aisleGroups.forEach(group => {
    // Separate items by midpoint
    const bottomItems = group.items.filter(item => locationToGrid(item.location).y <= MIDPOINT_Y)
    const topItems = group.items.filter(item => locationToGrid(item.location).y > MIDPOINT_Y)

    // Collect bottom items (approach from front)
    bottomItems.forEach(item => {
      const pos = locationToGrid(item.location)
      waypoints.push({
        step: step++,
        location: item.location,
        product: item.productName,
        action: `${item.quantity} adet topla`,
        x: pos.x,
        y: pos.y,
      })
      currentPos = pos
    })

    // Collect top items (approach from rear)
    if (topItems.length > 0) {
      topItems.reverse().forEach(item => {
        const pos = locationToGrid(item.location)
        waypoints.push({
          step: step++,
          location: item.location,
          product: item.productName,
          action: `${item.quantity} adet topla`,
          x: pos.x,
          y: pos.y,
        })
        currentPos = pos
      })
    }
  })

  waypoints.push({
    step: step++,
    location: 'PAKETLEME',
    product: '-',
    action: 'Paketleme alanina git',
    x: 1,
    y: 14,
  })

  return waypoints
}

// Routing Algorithm 5: Largest Gap
const largestGapRoute = (items: OrderItem[]): Waypoint[] => {
  const waypoints: Waypoint[] = []
  const aisleGroups = groupByAisle(items)
  let currentPos = { x: 1, y: 1 }
  let step = 1

  waypoints.push({
    step: step++,
    location: 'BASLANGIC',
    product: '-',
    action: 'Baslangic noktasi',
    x: currentPos.x,
    y: currentPos.y,
  })

  aisleGroups.forEach(group => {
    if (group.items.length === 1) {
      // Single item: just visit it
      const item = group.items[0]
      const pos = locationToGrid(item.location)
      waypoints.push({
        step: step++,
        location: item.location,
        product: item.productName,
        action: `${item.quantity} adet topla`,
        x: pos.x,
        y: pos.y,
      })
      currentPos = pos
      return
    }

    // Find largest gap between consecutive items
    let maxGap = 0
    let splitIndex = 0
    const positions = group.items.map(item => locationToGrid(item.location))

    for (let i = 0; i < positions.length - 1; i++) {
      const gap = Math.abs(positions[i + 1].y - positions[i].y)
      if (gap > maxGap) {
        maxGap = gap
        splitIndex = i + 1
      }
    }

    // Visit items before gap
    for (let i = 0; i < splitIndex; i++) {
      const item = group.items[i]
      const pos = positions[i]
      waypoints.push({
        step: step++,
        location: item.location,
        product: item.productName,
        action: `${item.quantity} adet topla`,
        x: pos.x,
        y: pos.y,
      })
      currentPos = pos
    }

    // Visit items after gap (reverse order)
    for (let i = group.items.length - 1; i >= splitIndex; i--) {
      const item = group.items[i]
      const pos = positions[i]
      waypoints.push({
        step: step++,
        location: item.location,
        product: item.productName,
        action: `${item.quantity} adet topla`,
        x: pos.x,
        y: pos.y,
      })
      currentPos = pos
    }
  })

  waypoints.push({
    step: step++,
    location: 'PAKETLEME',
    product: '-',
    action: 'Paketleme alanina git',
    x: 1,
    y: 14,
  })

  return waypoints
}

// Calculate metrics from waypoints
const calculateMetrics = (waypoints: Waypoint[], items: OrderItem[]): RouteMetrics => {
  let totalDistance = 0

  // Add distance and cumulative distance to waypoints
  for (let i = 1; i < waypoints.length; i++) {
    const prev = waypoints[i - 1]
    const curr = waypoints[i]
    const distance = manhattanDistance(prev, curr)
    curr.distance = distance * 5 // Convert to meters
    totalDistance += distance
  }

  for (let i = 1; i < waypoints.length; i++) {
    waypoints[i].cumulativeDistance = waypoints.slice(1, i + 1).reduce((sum, wp) => sum + (wp.distance || 0), 0)
  }

  const distanceInMeters = totalDistance * 5
  const estimatedTime = Math.round((totalDistance * 2.5 + items.length * 15) / 60)
  const ergonomicScore = Math.max(10, 100 - totalDistance * 2 - items.length * 3)

  return {
    totalDistance: distanceInMeters,
    estimatedTime,
    ergonomicScore: Math.round(ergonomicScore),
    stepCount: waypoints.length - 2, // Exclude start and end
  }
}

// Get routing function by policy
const getRoutingFunction = (policy: RoutingPolicy) => {
  switch (policy) {
    case 'nearest-neighbor': return nearestNeighborRoute
    case 's-shape': return sShapeRoute
    case 'return': return returnRoute
    case 'midpoint': return midpointRoute
    case 'largest-gap': return largestGapRoute
    default: return nearestNeighborRoute
  }
}

export default function OrderPickingPage() {
  const [items, setItems] = useState<OrderItem[]>(DEMO_ITEMS)
  const [newItem, setNewItem] = useState({
    productName: '',
    quantity: 0,
    location: '',
  })
  const [selectedPolicy, setSelectedPolicy] = useState<RoutingPolicy>('nearest-neighbor')
  const [optimizedRoute, setOptimizedRoute] = useState<Waypoint[]>([])
  const [metrics, setMetrics] = useState<RouteMetrics>({
    totalDistance: 0,
    estimatedTime: 0,
    ergonomicScore: 0,
    stepCount: 0,
  })
  const [showRoute, setShowRoute] = useState(false)
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([])
  const [showComparison, setShowComparison] = useState(false)

  const addItem = () => {
    if (!newItem.productName || !newItem.location) return

    const item: OrderItem = {
      id: Date.now().toString(),
      ...newItem,
    }
    setItems([...items, item])
    setNewItem({ productName: '', quantity: 0, location: '' })
  }

  const deleteItem = (id: string) => {
    setItems(items.filter((i) => i.id !== id))
    setShowRoute(false)
    setShowComparison(false)
  }

  const optimizeRoute = () => {
    const routingFn = getRoutingFunction(selectedPolicy)
    const waypoints = routingFn(items)
    const routeMetrics = calculateMetrics(waypoints, items)

    setOptimizedRoute(waypoints)
    setMetrics(routeMetrics)
    setShowRoute(true)
    setShowComparison(false)
  }

  const compareAllPolicies = () => {
    const results: ComparisonResult[] = ROUTING_POLICIES.map(policy => {
      const routingFn = getRoutingFunction(policy.value as RoutingPolicy)
      const waypoints = routingFn(items)
      const routeMetrics = calculateMetrics(waypoints, items)

      return {
        policy: policy.value,
        policyName: policy.label,
        metrics: routeMetrics,
      }
    })

    setComparisonResults(results)
    setShowComparison(true)
    setShowRoute(false)
  }

  const getBestPolicy = (): string => {
    if (comparisonResults.length === 0) return ''
    return comparisonResults.reduce((best, current) =>
      current.metrics.totalDistance < best.metrics.totalDistance ? current : best
    ).policy
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Siparis Toplama Optimizasyonu</h1>
            <p className="text-muted-foreground mt-1">
              En verimli toplama rotasini hesaplayin
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left panel - Order entry */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Siparis Kalemleri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add item form */}
                <div className="space-y-2">
                  <Label>Urun Adi</Label>
                  <Input
                    placeholder="Urun adi girin"
                    value={newItem.productName}
                    onChange={(e) => setNewItem({ ...newItem, productName: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>Miktar</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={newItem.quantity || ''}
                      onChange={(e) =>
                        setNewItem({ ...newItem, quantity: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Lokasyon</Label>
                    <Select value={newItem.location} onValueChange={(value) => setNewItem({ ...newItem, location: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Secin" />
                      </SelectTrigger>
                      <SelectContent>
                        {LOCATIONS.map((loc) => (
                          <SelectItem key={loc} value={loc}>
                            {loc}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={addItem} className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Ekle
                </Button>

                {/* Items table */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Urun</TableHead>
                        <TableHead>Miktar</TableHead>
                        <TableHead>Lokasyon</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.productName}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell className="font-mono">{item.location}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Routing Policy Selection */}
                <div className="space-y-2">
                  <Label>Rotalama Politikasi</Label>
                  <Select value={selectedPolicy} onValueChange={(value) => setSelectedPolicy(value as RoutingPolicy)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROUTING_POLICIES.map((policy) => (
                        <SelectItem key={policy.value} value={policy.value}>
                          {policy.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={optimizeRoute} className="gap-2" disabled={items.length === 0}>
                    <Navigation className="h-4 w-4" />
                    Rota Optimize Et
                  </Button>
                  <Button onClick={compareAllPolicies} variant="outline" className="gap-2" disabled={items.length === 0}>
                    <BarChart3 className="h-4 w-4" />
                    Tum Politikalari Karsilastir
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right panel - Route visualization */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Rota Gorsellestirme</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative bg-muted/20 border-2 border-border rounded-lg p-2" style={{ height: '400px' }}>
                  <svg width="100%" height="100%" viewBox="0 0 20 15" preserveAspectRatio="xMidYMid meet">
                    {/* Grid background */}
                    <defs>
                      <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
                        <path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="0.02" />
                      </pattern>
                    </defs>
                    <rect width="20" height="15" fill="url(#grid)" />

                    {/* Aisles (racks) */}
                    <rect x="2" y="2" width="2" height="11" fill="#3b82f6" opacity="0.3" />
                    <rect x="9" y="2" width="2" height="11" fill="#3b82f6" opacity="0.3" />
                    <rect x="16" y="2" width="2" height="11" fill="#3b82f6" opacity="0.3" />

                    {/* Aisle labels */}
                    <text x="3" y="1.5" fontSize="0.8" textAnchor="middle" fill="#3b82f6" fontWeight="bold">A</text>
                    <text x="10" y="1.5" fontSize="0.8" textAnchor="middle" fill="#3b82f6" fontWeight="bold">B</text>
                    <text x="17" y="1.5" fontSize="0.8" textAnchor="middle" fill="#3b82f6" fontWeight="bold">C</text>

                    {/* Start point */}
                    <circle cx="1" cy="1" r="0.4" fill="#22c55e" />
                    <text x="1" y="1.1" fontSize="0.5" textAnchor="middle" fill="white" fontWeight="bold">S</text>

                    {/* End point (packing area) */}
                    <rect x="0.5" y="13.5" width="2" height="1" fill="#f59e0b" opacity="0.5" />
                    <text x="1.5" y="14.3" fontSize="0.4" textAnchor="middle" fill="#000">Paketleme</text>

                    {/* Route visualization */}
                    {showRoute && optimizedRoute.length > 0 && (
                      <>
                        {/* Route lines - Manhattan style */}
                        {optimizedRoute.map((wp, i) => {
                          if (i === 0) return null
                          const prev = optimizedRoute[i - 1]
                          return (
                            <g key={`line-${i}`}>
                              {/* Horizontal line */}
                              <line
                                x1={prev.x}
                                y1={prev.y}
                                x2={wp.x}
                                y2={prev.y}
                                stroke="#ef4444"
                                strokeWidth="0.15"
                                strokeDasharray="0.3,0.15"
                              />
                              {/* Vertical line */}
                              <line
                                x1={wp.x}
                                y1={prev.y}
                                x2={wp.x}
                                y2={wp.y}
                                stroke="#ef4444"
                                strokeWidth="0.15"
                                strokeDasharray="0.3,0.15"
                              />
                            </g>
                          )
                        })}

                        {/* Waypoints */}
                        {optimizedRoute.slice(1, -1).map((wp) => (
                          <g key={wp.step}>
                            <circle cx={wp.x} cy={wp.y} r="0.35" fill="#ef4444" />
                            <text
                              x={wp.x}
                              y={wp.y + 0.15}
                              fontSize="0.5"
                              textAnchor="middle"
                              fill="white"
                              fontWeight="bold"
                            >
                              {wp.step - 1}
                            </text>
                          </g>
                        ))}
                      </>
                    )}
                  </svg>
                </div>
              </CardContent>
            </Card>

            {/* Metrics */}
            {showRoute && (
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Toplam Mesafe</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metrics.totalDistance}m</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Tahmini Sure</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metrics.estimatedTime} dk</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Ergonomik Skor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metrics.ergonomicScore}/100</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Adim Sayisi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metrics.stepCount}</div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Comparison Table */}
        {showComparison && comparisonResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Politika Karsilastirmasi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Politika</TableHead>
                      <TableHead>Toplam Mesafe</TableHead>
                      <TableHead>Tahmini Sure</TableHead>
                      <TableHead>Adim Sayisi</TableHead>
                      <TableHead>Ergonomik Skor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {comparisonResults.map((result) => {
                      const isBest = result.policy === getBestPolicy()
                      return (
                        <TableRow key={result.policy} className={isBest ? 'bg-green-50 dark:bg-green-950' : ''}>
                          <TableCell className="font-medium">
                            {result.policyName}
                            {isBest && (
                              <Badge className="ml-2 bg-green-600">En Iyi</Badge>
                            )}
                          </TableCell>
                          <TableCell className={isBest ? 'font-bold text-green-700 dark:text-green-400' : ''}>
                            {result.metrics.totalDistance}m
                          </TableCell>
                          <TableCell>{result.metrics.estimatedTime} dk</TableCell>
                          <TableCell>{result.metrics.stepCount}</TableCell>
                          <TableCell>{result.metrics.ergonomicScore}/100</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Route steps table */}
        {showRoute && optimizedRoute.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Rota Adimlari</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Adim</TableHead>
                      <TableHead>Lokasyon</TableHead>
                      <TableHead>Urun</TableHead>
                      <TableHead>Islem</TableHead>
                      <TableHead className="text-right">Mesafe</TableHead>
                      <TableHead className="text-right">Toplam Mesafe</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {optimizedRoute.map((wp) => (
                      <TableRow key={wp.step}>
                        <TableCell className="font-bold">{wp.step}</TableCell>
                        <TableCell className="font-mono">{wp.location}</TableCell>
                        <TableCell>{wp.product}</TableCell>
                        <TableCell>{wp.action}</TableCell>
                        <TableCell className="text-right">
                          {wp.distance ? `${wp.distance.toFixed(0)}m` : '-'}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {wp.cumulativeDistance ? `${wp.cumulativeDistance.toFixed(0)}m` : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  )
}
