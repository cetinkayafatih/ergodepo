'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Activity, Play, Square, AlertTriangle, TrendingUp } from 'lucide-react'
import { ActivityHeatmap, generateHeatmapData } from '@/components/warehouse/activity-heatmap'

interface PathPoint {
  x: number
  y: number
  timestamp: number
}

interface WorkerPath {
  workerId: string
  workerName: string
  color: string
  points: PathPoint[]
  isProductive: boolean
}

const WORKERS = [
  { id: '1', name: 'Ahmet Yilmaz', position: 'Depocu' },
  { id: '2', name: 'Ayse Kaya', position: 'Paketci' },
  { id: '3', name: 'Mehmet Demir', position: 'Kalite Kontrolcu' },
]

const WORKER_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6']

const GRID_WIDTH = 20
const GRID_HEIGHT = 15

type TimePeriod = 'all' | 'morning' | 'afternoon' | 'evening'

const TIME_PERIODS = [
  { value: 'all', label: 'Tum Gun' },
  { value: 'morning', label: 'Sabah (06:00-12:00)' },
  { value: 'afternoon', label: 'Oglen (12:00-18:00)' },
  { value: 'evening', label: 'Aksam (18:00-00:00)' },
]

// Manhattan distance calculation
const calculateManhattanDistance = (points: PathPoint[]): number => {
  let distance = 0
  for (let i = 1; i < points.length; i++) {
    distance += Math.abs(points[i].x - points[i - 1].x) + Math.abs(points[i].y - points[i - 1].y)
  }
  return distance * 5 // meters
}

// Filter points by time period
const filterPointsByPeriod = (points: PathPoint[], period: TimePeriod): PathPoint[] => {
  if (period === 'all') return points

  return points.filter((point) => {
    const date = new Date(point.timestamp)
    const hour = date.getHours()

    switch (period) {
      case 'morning':
        return hour >= 6 && hour < 12
      case 'afternoon':
        return hour >= 12 && hour < 18
      case 'evening':
        return hour >= 18 || hour < 6
      default:
        return true
    }
  })
}

// Get color gradient for heatmap
const getHeatmapColor = (visits: number, maxVisits: number): string => {
  const ratio = visits / maxVisits
  if (ratio < 0.25) return `rgba(254, 240, 138, ${ratio * 2})` // light yellow
  if (ratio < 0.5) return `rgba(251, 146, 60, ${ratio})` // orange
  if (ratio < 0.75) return `rgba(239, 68, 68, ${ratio})` // red
  return `rgba(127, 29, 29, ${ratio * 0.8})` // dark red
}

// Generate demo data
const generateDemoData = (): WorkerPath[] => {
  const now = Date.now()

  return [
    {
      workerId: '1',
      workerName: 'Ahmet Yilmaz',
      color: WORKER_COLORS[0],
      isProductive: true,
      points: [
        { x: 2, y: 13.5, timestamp: now - 300000 },
        { x: 2.5, y: 11, timestamp: now - 270000 },
        { x: 3, y: 8, timestamp: now - 240000 },
        { x: 4, y: 6, timestamp: now - 210000 },
        { x: 9.5, y: 6, timestamp: now - 180000 },
        { x: 10, y: 8, timestamp: now - 150000 },
        { x: 10, y: 11, timestamp: now - 120000 },
        { x: 9.5, y: 12, timestamp: now - 90000 },
        { x: 5, y: 12.5, timestamp: now - 60000 },
        { x: 2, y: 13.5, timestamp: now - 30000 },
      ],
    },
    {
      workerId: '2',
      workerName: 'Ayse Kaya',
      color: WORKER_COLORS[1],
      isProductive: true,
      points: [
        { x: 2, y: 13.5, timestamp: now - 280000 },
        { x: 5, y: 12, timestamp: now - 250000 },
        { x: 9.5, y: 10, timestamp: now - 220000 },
        { x: 10, y: 7, timestamp: now - 190000 },
        { x: 9.5, y: 4, timestamp: now - 160000 },
        { x: 6, y: 3, timestamp: now - 130000 },
        { x: 3, y: 4, timestamp: now - 100000 },
        { x: 2, y: 13.5, timestamp: now - 70000 },
      ],
    },
    {
      workerId: '3',
      workerName: 'Mehmet Demir',
      color: WORKER_COLORS[2],
      isProductive: false,
      points: [
        { x: 2, y: 13.5, timestamp: now - 260000 },
        { x: 4, y: 12, timestamp: now - 240000 },
        { x: 6, y: 11, timestamp: now - 220000 },
        { x: 9.5, y: 11, timestamp: now - 200000 },
        { x: 10, y: 9, timestamp: now - 180000 },
        { x: 9.5, y: 7, timestamp: now - 160000 },
        { x: 8, y: 6, timestamp: now - 140000 },
        { x: 6, y: 6, timestamp: now - 120000 },
        { x: 4, y: 7, timestamp: now - 100000 },
        { x: 3, y: 9, timestamp: now - 80000 },
        { x: 2.5, y: 11, timestamp: now - 60000 },
        { x: 2, y: 13.5, timestamp: now - 40000 },
      ],
    },
  ]
}

export default function SpaghettiDiagramPage() {
  const [selectedWorker, setSelectedWorker] = useState('')
  const [recording, setRecording] = useState(false)
  const [workerPaths, setWorkerPaths] = useState<WorkerPath[]>([])
  const [currentPath, setCurrentPath] = useState<PathPoint[]>([])
  const [isCurrentPathProductive, setIsCurrentPathProductive] = useState(true)
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('all')

  const startRecording = () => {
    if (!selectedWorker) return
    setRecording(true)
    setCurrentPath([])
  }

  const stopRecording = () => {
    if (currentPath.length === 0) return

    const worker = WORKERS.find((w) => w.id === selectedWorker)
    if (!worker) return

    const newPath: WorkerPath = {
      workerId: worker.id,
      workerName: worker.name,
      color: WORKER_COLORS[workerPaths.length % WORKER_COLORS.length],
      points: currentPath,
      isProductive: isCurrentPathProductive,
    }

    setWorkerPaths([...workerPaths, newPath])
    setCurrentPath([])
    setRecording(false)
  }

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!recording) return

    const svg = e.currentTarget
    const rect = svg.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * GRID_WIDTH
    const y = ((e.clientY - rect.top) / rect.height) * GRID_HEIGHT

    setCurrentPath([...currentPath, { x, y, timestamp: Date.now() }])
  }

  const loadDemoData = () => {
    setWorkerPaths(generateDemoData())
    setRecording(false)
    setCurrentPath([])
  }

  // Filter paths by time period
  const filteredPaths = workerPaths
    .map((path) => ({
      ...path,
      points: filterPointsByPeriod(path.points, timePeriod),
    }))
    .filter((path) => path.points.length > 0)

  // Calculate heatmap based on filtered paths
  const heatmap = new Map<string, number>()
  filteredPaths.forEach((path) => {
    path.points.forEach((point) => {
      const key = `${Math.floor(point.x)}-${Math.floor(point.y)}`
      heatmap.set(key, (heatmap.get(key) || 0) + 1)
    })
  })

  // Find max visits for color gradient
  const maxVisits = Math.max(...Array.from(heatmap.values()), 1)

  // Calculate statistics
  const totalDistance = filteredPaths.reduce(
    (sum, path) => sum + calculateManhattanDistance(path.points),
    0
  )
  const avgDistance = filteredPaths.length > 0 ? totalDistance / filteredPaths.length : 0

  const productiveDistance = filteredPaths
    .filter((p) => p.isProductive)
    .reduce((sum, path) => sum + calculateManhattanDistance(path.points), 0)

  const nonProductiveDistance = totalDistance - productiveDistance
  const productivePercentage = totalDistance > 0 ? (productiveDistance / totalDistance) * 100 : 0

  // Worker comparison
  const workerStats = filteredPaths.reduce((acc, path) => {
    const existingStat = acc.find((s) => s.workerId === path.workerId)
    const distance = calculateManhattanDistance(path.points)

    if (existingStat) {
      existingStat.totalDistance += distance
      existingStat.tripCount += 1
      if (path.isProductive) {
        existingStat.productiveDistance += distance
      }
    } else {
      acc.push({
        workerId: path.workerId,
        workerName: path.workerName,
        totalDistance: distance,
        productiveDistance: path.isProductive ? distance : 0,
        tripCount: 1,
      })
    }

    return acc
  }, [] as Array<{ workerId: string; workerName: string; totalDistance: number; productiveDistance: number; tripCount: number }>)

  const mostEfficientWorker = workerStats.reduce(
    (best, worker) => {
      const efficiency = worker.totalDistance > 0 ? (worker.productiveDistance / worker.totalDistance) * 100 : 0
      return efficiency > best.efficiency ? { workerId: worker.workerId, efficiency } : best
    },
    { workerId: '', efficiency: 0 }
  )

  // Bottleneck detection (top 3 zones)
  const bottlenecks = Array.from(heatmap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key, visits]) => {
      const [x, y] = key.split('-').map(Number)
      let zoneName = 'Koridor'
      if (x >= 2 && x <= 4) zoneName = 'Raf A Arasi'
      else if (x >= 9 && x <= 11) zoneName = 'Raf B Arasi'
      else if (x >= 16 && x <= 18) zoneName = 'Raf C Arasi'
      else if (y >= 13) zoneName = 'Paketleme Bolge'

      return { zone: zoneName, coordinate: key, visits }
    })

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Spagetti Diyagrami</h1>
            <p className="text-muted-foreground mt-1">
              Calisan hareketlerini izleyin ve analiz edin
            </p>
          </div>
          <Button onClick={loadDemoData} variant="outline">
            Demo Veri Yukle
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Kayit Kontrolleri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Calisan Sec</Label>
                  <Select value={selectedWorker} onValueChange={setSelectedWorker} disabled={recording}>
                    <SelectTrigger>
                      <SelectValue placeholder="Calisan secin" />
                    </SelectTrigger>
                    <SelectContent>
                      {WORKERS.map((worker) => (
                        <SelectItem key={worker.id} value={worker.id}>
                          {worker.name} - {worker.position}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Hareket Tipi</Label>
                  <Select
                    value={isCurrentPathProductive ? 'productive' : 'non-productive'}
                    onValueChange={(v) => setIsCurrentPathProductive(v === 'productive')}
                    disabled={!recording}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="productive">Uretken (Urun tasima)</SelectItem>
                      <SelectItem value="non-productive">Uretken Olmayan (Bos)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Zaman Periyodu</Label>
                  <Select value={timePeriod} onValueChange={(v) => setTimePeriod(v as TimePeriod)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_PERIODS.map((period) => (
                        <SelectItem key={period.value} value={period.value}>
                          {period.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {!recording ? (
                  <Button
                    onClick={startRecording}
                    disabled={!selectedWorker}
                    className="w-full gap-2"
                  >
                    <Play className="h-4 w-4" />
                    Kayit Baslat
                  </Button>
                ) : (
                  <Button
                    onClick={stopRecording}
                    variant="destructive"
                    className="w-full gap-2"
                  >
                    <Square className="h-4 w-4" />
                    Kaydi Durdur
                  </Button>
                )}

                {recording && (
                  <div className="p-3 bg-red-100 text-red-800 rounded-lg text-sm">
                    <Activity className="h-4 w-4 inline mr-2" />
                    Kayit devam ediyor... Haritaya tiklayarak rotayi cizin.
                  </div>
                )}

                <div className="pt-4 border-t">
                  <div className="text-sm font-medium mb-2">Kaydedilen Rotalar</div>
                  <div className="space-y-2">
                    {workerPaths.map((path, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 bg-muted rounded"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: path.color }}
                          />
                          <span className="text-sm">{path.workerName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={path.isProductive ? 'default' : 'secondary'}>
                            {path.isProductive ? 'Uretken' : 'Uretken Olmayan'}
                          </Badge>
                          <Badge variant="outline">{path.points.length} nokta</Badge>
                        </div>
                      </div>
                    ))}
                    {workerPaths.length === 0 && (
                      <div className="text-sm text-muted-foreground text-center py-4">
                        Henuz rota kaydedilmedi
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Analysis panel */}
            <Card>
              <CardHeader>
                <CardTitle>Genel Istatistikler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground">Toplam Mesafe</div>
                  <div className="text-2xl font-bold">{totalDistance.toFixed(0)} m</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Ortalama Mesafe/Yolculuk</div>
                  <div className="text-2xl font-bold">{avgDistance.toFixed(0)} m</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Uretken</div>
                    <div className="text-lg font-bold text-blue-600">
                      {productiveDistance.toFixed(0)} m
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {productivePercentage.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Uretken Olmayan</div>
                    <div className="text-lg font-bold text-orange-600">
                      {nonProductiveDistance.toFixed(0)} m
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {(100 - productivePercentage).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Worker comparison */}
            {workerStats.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Calisan Karsilastirmasi</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Calisan</TableHead>
                        <TableHead>Mesafe</TableHead>
                        <TableHead>Uretken %</TableHead>
                        <TableHead>Trip</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {workerStats.map((stat) => {
                        const efficiency = stat.totalDistance > 0
                          ? (stat.productiveDistance / stat.totalDistance) * 100
                          : 0
                        const isTopPerformer = stat.workerId === mostEfficientWorker.workerId

                        return (
                          <TableRow
                            key={stat.workerId}
                            className={isTopPerformer ? 'bg-green-50' : ''}
                          >
                            <TableCell className="font-medium">
                              {stat.workerName.split(' ')[0]}
                              {isTopPerformer && (
                                <TrendingUp className="inline ml-1 h-3 w-3 text-green-600" />
                              )}
                            </TableCell>
                            <TableCell>{stat.totalDistance.toFixed(0)}m</TableCell>
                            <TableCell>
                              <span className={efficiency >= 70 ? 'text-green-600' : 'text-orange-600'}>
                                {efficiency.toFixed(0)}%
                              </span>
                            </TableCell>
                            <TableCell>{stat.tripCount}</TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* Bottleneck detection */}
            {bottlenecks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Darbogaz Tespiti</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {bottlenecks.map((bottleneck, idx) => (
                    <div
                      key={bottleneck.coordinate}
                      className="flex items-start justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm">{bottleneck.zone}</div>
                        <div className="text-xs text-muted-foreground">
                          Koordinat: {bottleneck.coordinate}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={bottleneck.visits > 10 ? 'destructive' : 'secondary'}>
                          {bottleneck.visits} ziyaret
                        </Badge>
                        {bottleneck.visits > 10 && (
                          <AlertTriangle className="h-4 w-4 text-destructive" />
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Warehouse grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Depo Hareket Haritasi</CardTitle>
              </CardHeader>
              <CardContent>
                <svg
                  width="100%"
                  height="500"
                  viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
                  className="border-2 border-border rounded-lg cursor-crosshair"
                  onClick={handleCanvasClick}
                >
                  {/* Grid background */}
                  <defs>
                    <pattern id="spaghetti-grid" width="1" height="1" patternUnits="userSpaceOnUse">
                      <path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="0.02" />
                    </pattern>
                  </defs>
                  <rect width={GRID_WIDTH} height={GRID_HEIGHT} fill="url(#spaghetti-grid)" />

                  {/* Enhanced heatmap visualization */}
                  {Array.from(heatmap.entries()).map(([key, visits]) => {
                    const [x, y] = key.split('-').map(Number)
                    const color = getHeatmapColor(visits, maxVisits)
                    return (
                      <rect
                        key={key}
                        x={x}
                        y={y}
                        width="1"
                        height="1"
                        fill={color}
                      />
                    )
                  })}

                  {/* Aisles/Racks */}
                  <rect x="2" y="2" width="2" height="11" fill="#3b82f6" opacity="0.2" />
                  <rect x="9" y="2" width="2" height="11" fill="#3b82f6" opacity="0.2" />
                  <rect x="16" y="2" width="2" height="11" fill="#3b82f6" opacity="0.2" />

                  {/* Packing area */}
                  <rect x="0.5" y="13" width="3" height="1.5" fill="#22c55e" opacity="0.2" />
                  <text x="2" y="14" fontSize="0.5" textAnchor="middle" fill="#000">Paketleme</text>

                  {/* Completed paths */}
                  {filteredPaths.map((path, idx) => (
                    <g key={idx}>
                      <path
                        d={path.points
                          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                          .join(' ')}
                        stroke={path.isProductive ? '#3b82f6' : '#f97316'}
                        strokeWidth="0.1"
                        fill="none"
                        opacity="0.7"
                      />
                      {/* Start point */}
                      <circle
                        cx={path.points[0].x}
                        cy={path.points[0].y}
                        r="0.2"
                        fill={path.isProductive ? '#3b82f6' : '#f97316'}
                      />
                      {/* End point */}
                      <circle
                        cx={path.points[path.points.length - 1].x}
                        cy={path.points[path.points.length - 1].y}
                        r="0.2"
                        fill={path.isProductive ? '#3b82f6' : '#f97316'}
                      />
                    </g>
                  ))}

                  {/* Current recording path */}
                  {recording && currentPath.length > 0 && (
                    <g>
                      <path
                        d={currentPath
                          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                          .join(' ')}
                        stroke={isCurrentPathProductive ? '#3b82f6' : '#f97316'}
                        strokeWidth="0.15"
                        fill="none"
                        strokeDasharray="0.2,0.1"
                      />
                      {currentPath.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={p.x}
                          cy={p.y}
                          r="0.1"
                          fill={isCurrentPathProductive ? '#3b82f6' : '#f97316'}
                        />
                      ))}
                    </g>
                  )}
                </svg>

                {recording && (
                  <div className="mt-4 text-sm text-muted-foreground text-center">
                    Haritaya tiklayarak calisanin hareketini kaydedin
                  </div>
                )}

                {/* Legend */}
                <div className="mt-4 flex items-center justify-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-1 bg-blue-600" />
                    <span>Uretken Hareket</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-1 bg-orange-600" />
                    <span>Uretken Olmayan Hareket</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Plotly Activity Heatmap */}
            {filteredPaths.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Aktivite Isi Haritasi</CardTitle>
                </CardHeader>
                <CardContent>
                  <ActivityHeatmap
                    gridWidth={GRID_WIDTH}
                    gridHeight={GRID_HEIGHT}
                    visitCounts={generateHeatmapData(
                      filteredPaths.map((p) => ({ points: p.points })),
                      GRID_WIDTH,
                      GRID_HEIGHT,
                    )}
                    title="Ziyaret Yogunlugu"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
