'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { AlertTriangle, CheckCircle, TrendingUp, FileText, Zap, Plus, Trash2 } from 'lucide-react'

interface ProductPlacement {
  id: string
  name: string
  weight: number
  x: number
  y: number
  level: number // 1=low, 2=waist, 3=high
  riskScore: number
}

interface RouteComparison {
  id: string
  name: string
  distance: number
  liftingLoad: number
  ergonomicScore: number
}

interface Worker {
  id: string
  name: string
  heightCm: number
  shoulderHeightCm: number
  knuckleHeightCm: number
}

interface LiftingTask {
  id: string
  name: string
  weightKg: number
  shelfLevel: number
  repsPerHour: number
}

interface HourlyFatigue {
  hour: number
  totalLifts: number
  avgLI: number
  fatigueMultiplier: number
  cumulativeRisk: number
}

const DEMO_PRODUCTS: ProductPlacement[] = [
  { id: '1', name: 'Erkek Pamuklu Corap (2kg)', weight: 2, x: 3, y: 5, level: 2, riskScore: 15 },
  { id: '2', name: 'Termal Kis Corabi (8kg)', weight: 8, x: 10, y: 4, level: 1, riskScore: 75 },
  { id: '3', name: 'Kadin Bambu Corap (1.5kg)', weight: 1.5, x: 16, y: 6, level: 2, riskScore: 12 },
  { id: '4', name: 'Agir Kargo Kutusu (15kg)', weight: 15, x: 3, y: 10, level: 3, riskScore: 92 },
  { id: '5', name: 'Cocuk Spor Corap (1kg)', weight: 1, x: 17, y: 3, level: 2, riskScore: 8 },
]

const DEMO_ROUTES: RouteComparison[] = [
  { id: '1', name: 'Mevcut Rota', distance: 145, liftingLoad: 180, ergonomicScore: 45 },
  { id: '2', name: 'Optimize Rota A', distance: 98, liftingLoad: 120, ergonomicScore: 72 },
  { id: '3', name: 'Optimize Rota B', distance: 112, liftingLoad: 95, ergonomicScore: 78 },
]

const DEMO_WORKERS: Worker[] = [
  { id: '1', name: 'Ahmet', heightCm: 175, shoulderHeightCm: 145, knuckleHeightCm: 70 },
  { id: '2', name: 'Ayse', heightCm: 165, shoulderHeightCm: 135, knuckleHeightCm: 65 },
  { id: '3', name: 'Mehmet', heightCm: 180, shoulderHeightCm: 150, knuckleHeightCm: 75 },
]

const INITIAL_TASKS: LiftingTask[] = [
  { id: '1', name: 'Raf A\'dan kutu alma', weightKg: 8, shelfLevel: 1, repsPerHour: 6 },
  { id: '2', name: 'Paketleme masasina koyma', weightKg: 8, shelfLevel: 3, repsPerHour: 6 },
  { id: '3', name: 'Ust raftan malzeme indirme', weightKg: 5, shelfLevel: 5, repsPerHour: 3 },
]

const RECOMMENDATIONS = [
  {
    priority: 'high',
    title: 'Agir urunleri bel hizasina tasiyin',
    description: '15kg uzerindeki urunler yuksek raflarda, ergonomik risk %92',
    impact: 'Risk %60 azalir',
  },
  {
    priority: 'high',
    title: 'A sinifi urunleri girise yakin yerlestirin',
    description: 'En cok siparis edilen 5 urun ortalama 145m mesafede',
    impact: 'Mesafe %35 azalir',
  },
  {
    priority: 'medium',
    title: 'Sikca birlikte alinan urunleri yakin konumlandirin',
    description: 'Erkek ve kadin coraplar farkli koridorlarda',
    impact: 'Zaman %20 kazanir',
  },
  {
    priority: 'low',
    title: 'Paketleme alanini genisletin',
    description: 'Mevcut alan peak saatlerde yetersiz',
    impact: 'Verimlilik %15 artar',
  },
]

// NIOSH-like LI estimation
function estimateTaskLI(weightKg: number, shelfLevel: number, workerHeightCm: number): number {
  const levelHeights = [20, 50, 75, 130, 175] // cm from floor
  const V = levelHeights[shelfLevel - 1]
  const H = 35 // average horizontal distance
  const HM = 25 / H
  const VM = 1 - 0.003 * Math.abs(V - 75)
  const DM = 0.82 + 4.5 / 25
  const AM = 1.0 // no asymmetry
  const FM = 0.94 // moderate frequency
  const CM = 0.95 // fair coupling
  const LC = 23
  const RWL = LC * HM * VM * DM * AM * FM * CM
  return RWL > 0 ? weightKg / RWL : 999
}

export default function IntegrationPage() {
  const [products, setProducts] = useState<ProductPlacement[]>(DEMO_PRODUCTS)
  const [selectedRoute, setSelectedRoute] = useState('1')
  const [optimized, setOptimized] = useState(false)

  // Cumulative Fatigue state
  const [selectedWorker, setSelectedWorker] = useState<string>('1')
  const [shiftHours, setShiftHours] = useState<number>(8)
  const [tasks, setTasks] = useState<LiftingTask[]>(INITIAL_TASKS)
  const [fatigueAnalysis, setFatigueAnalysis] = useState<HourlyFatigue[] | null>(null)
  const [newTask, setNewTask] = useState<Partial<LiftingTask>>({
    name: '',
    weightKg: 5,
    shelfLevel: 3,
    repsPerHour: 1,
  })

  const getRiskColor = (score: number): string => {
    if (score < 20) return 'bg-green-500'
    if (score < 50) return 'bg-yellow-500'
    if (score < 75) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const optimizeLayout = () => {
    // Simple optimization: move heavy items to waist level
    const optimizedProducts = products.map((p) => {
      if (p.weight > 10 && p.level !== 2) {
        return { ...p, level: 2, riskScore: Math.max(15, p.riskScore - 50) }
      }
      return p
    })
    setProducts(optimizedProducts)
    setOptimized(true)
  }

  const addTask = () => {
    if (!newTask.name || !newTask.weightKg || !newTask.shelfLevel || !newTask.repsPerHour) return
    const task: LiftingTask = {
      id: Date.now().toString(),
      name: newTask.name,
      weightKg: newTask.weightKg,
      shelfLevel: newTask.shelfLevel,
      repsPerHour: newTask.repsPerHour,
    }
    setTasks([...tasks, task])
    setNewTask({ name: '', weightKg: 5, shelfLevel: 3, repsPerHour: 1 })
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  const analyzeFatigue = () => {
    const worker = DEMO_WORKERS.find((w) => w.id === selectedWorker)
    if (!worker) return

    const hourlyData: HourlyFatigue[] = []
    let cumulativeRisk = 0

    for (let hour = 1; hour <= shiftHours; hour++) {
      // Calculate total lifts and average LI for this hour
      let totalLifts = 0
      let totalLI = 0

      tasks.forEach((task) => {
        const li = estimateTaskLI(task.weightKg, task.shelfLevel, worker.heightCm)
        totalLifts += task.repsPerHour
        totalLI += li * task.repsPerHour
      })

      const avgLI = totalLifts > 0 ? totalLI / totalLifts : 0
      const fatigueMultiplier = 1.0 + (hour - 1) * 0.05
      const hourlyRisk = totalLifts * avgLI * fatigueMultiplier
      cumulativeRisk += hourlyRisk

      hourlyData.push({
        hour,
        totalLifts,
        avgLI,
        fatigueMultiplier,
        cumulativeRisk,
      })
    }

    setFatigueAnalysis(hourlyData)
  }

  const avgRiskScore = products.reduce((sum, p) => sum + p.riskScore, 0) / products.length
  const highRiskCount = products.filter((p) => p.riskScore > 75).length

  const selectedRouteData = DEMO_ROUTES.find((r) => r.id === selectedRoute)

  // Cumulative fatigue metrics
  const totalLifts = fatigueAnalysis
    ? fatigueAnalysis.reduce((sum, h) => sum + h.totalLifts, 0)
    : 0
  const avgLI = fatigueAnalysis && fatigueAnalysis.length > 0 ? fatigueAnalysis[0].avgLI : 0
  const dailyLiftingLoad = fatigueAnalysis
    ? fatigueAnalysis.reduce((sum, h) => sum + h.totalLifts * h.avgLI, 0)
    : 0
  const finalCumulativeRisk = fatigueAnalysis
    ? fatigueAnalysis[fatigueAnalysis.length - 1].cumulativeRisk
    : 0

  const getCumulativeRiskColor = (risk: number): string => {
    if (risk < 100) return 'bg-green-500'
    if (risk < 200) return 'bg-yellow-500'
    if (risk < 300) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const getCumulativeRiskBadge = (risk: number) => {
    if (risk < 100) return <Badge className="bg-green-600">Dusuk</Badge>
    if (risk < 200) return <Badge className="bg-yellow-600">Orta</Badge>
    if (risk < 300) return <Badge className="bg-orange-600">Yuksek</Badge>
    return <Badge className="bg-red-600">Kritik</Badge>
  }

  const getFatigueRecommendation = (risk: number): string => {
    if (risk > 200)
      return 'Vardiya icerisinde ek mola gerekli. Gorev rotasyonu onerilir.'
    if (risk > 150)
      return 'Yorgunluk birikmesi gozlemleniyor. Otomatik gorev dagitimi dikkate alinmali.'
    return 'Kumulatif risk kabul edilebilir seviyede.'
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Ergonomi-Depo Entegrasyonu</h1>
            <p className="text-muted-foreground mt-1">
              Ergonomik risk analizi ile depo optimizasyonunu birlestirin
            </p>
          </div>
          <Badge variant="default" className="gap-2">
            <Zap className="h-4 w-4" />
            Ana Ayirt Edici Modül
          </Badge>
        </div>

        <Tabs defaultValue="layout" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="layout">Ergonomik Yerlesim</TabsTrigger>
            <TabsTrigger value="route">Rota Ergonomi Analizi</TabsTrigger>
            <TabsTrigger value="report">Entegre Rapor</TabsTrigger>
            <TabsTrigger value="fatigue">Kumulatif Yorgunluk</TabsTrigger>
          </TabsList>

          {/* Tab 1: Ergonomic Layout */}
          <TabsContent value="layout" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Depo Ergonomik Yerlesim Haritasi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <svg
                      width="100%"
                      height="400"
                      viewBox="0 0 20 15"
                      className="border-2 border-border rounded-lg"
                    >
                      {/* Grid */}
                      <defs>
                        <pattern id="erg-grid" width="1" height="1" patternUnits="userSpaceOnUse">
                          <path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="0.02" />
                        </pattern>
                      </defs>
                      <rect width="20" height="15" fill="url(#erg-grid)" />

                      {/* Racks */}
                      <rect x="2" y="2" width="2" height="11" fill="#e2e8f0" />
                      <rect x="9" y="2" width="2" height="11" fill="#e2e8f0" />
                      <rect x="16" y="2" width="2" height="11" fill="#e2e8f0" />

                      {/* Products with risk color coding */}
                      {products.map((product) => (
                        <g key={product.id}>
                          <rect
                            x={product.x - 0.4}
                            y={product.y - 0.4}
                            width="0.8"
                            height="0.8"
                            className={getRiskColor(product.riskScore)}
                            opacity="0.8"
                          />
                          <text
                            x={product.x}
                            y={product.y + 0.15}
                            fontSize="0.4"
                            textAnchor="middle"
                            fill="white"
                            fontWeight="bold"
                          >
                            {product.weight}kg
                          </text>
                        </g>
                      ))}
                    </svg>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-green-500 rounded" />
                          <span>Dusuk Risk (&lt;20)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-yellow-500 rounded" />
                          <span>Orta Risk (20-50)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-orange-500 rounded" />
                          <span>Yuksek Risk (50-75)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-red-500 rounded" />
                          <span>Kritik Risk (&gt;75)</span>
                        </div>
                      </div>
                      <Button onClick={optimizeLayout} disabled={optimized}>
                        {optimized ? 'Optimize Edildi' : 'Optimize Et'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Oneriler</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                      <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                      <div className="text-sm">
                        <div className="font-semibold text-red-900">Agir urunleri tasıyin</div>
                        <div className="text-red-700">Bel hizasina yerlestirilmeli</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div className="text-sm">
                        <div className="font-semibold text-yellow-900">Sikca kullanilan urunler</div>
                        <div className="text-yellow-700">Girise yakin konumlandirin</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      <div className="text-sm">
                        <div className="font-semibold text-green-900">Hafif urunler</div>
                        <div className="text-green-700">Uygun sekilde yerlestirilmis</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Route Ergonomics Analysis */}
          <TabsContent value="route" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Rota Secimi ve Karsilastirma</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Siparis Secin</label>
                  <Select value={selectedRoute} onValueChange={setSelectedRoute}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DEMO_ROUTES.map((route) => (
                        <SelectItem key={route.id} value={route.id}>
                          {route.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedRouteData && (
                  <div className="grid grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Mesafe</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{selectedRouteData.distance}m</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Kaldirma Yuku</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{selectedRouteData.liftingLoad}kg</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Ergonomik Skor</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {selectedRouteData.ergonomicScore}/100
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rota Karsilastirma Tablosu</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rota</TableHead>
                      <TableHead className="text-right">Mesafe (m)</TableHead>
                      <TableHead className="text-right">Kaldirma Yuku (kg)</TableHead>
                      <TableHead className="text-right">Ergonomik Skor</TableHead>
                      <TableHead>Durum</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DEMO_ROUTES.map((route) => (
                      <TableRow
                        key={route.id}
                        className={selectedRoute === route.id ? 'bg-muted' : ''}
                      >
                        <TableCell className="font-medium">{route.name}</TableCell>
                        <TableCell className="text-right">{route.distance}</TableCell>
                        <TableCell className="text-right">{route.liftingLoad}</TableCell>
                        <TableCell className="text-right">
                          <span className="font-semibold">{route.ergonomicScore}</span>/100
                        </TableCell>
                        <TableCell>
                          {route.ergonomicScore > 70 ? (
                            <Badge variant="default">Iyi</Badge>
                          ) : route.ergonomicScore > 50 ? (
                            <Badge variant="secondary">Orta</Badge>
                          ) : (
                            <Badge variant="destructive">Riskli</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 3: Integrated Report */}
          <TabsContent value="report" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Ortalama Ergonomik Skor</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{avgRiskScore.toFixed(0)}/100</div>
                  <p className="text-xs text-muted-foreground">Mevcut durum</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Ort. Toplama Mesafesi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">145m</div>
                  <p className="text-xs text-muted-foreground">Siparis basina</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Yuksek Riskli Lokasyonlar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{highRiskCount}</div>
                  <p className="text-xs text-muted-foreground">Acil mudahale gerekli</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Optimizasyon Onerileri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {RECOMMENDATIONS.map((rec, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Badge
                        variant={
                          rec.priority === 'high'
                            ? 'destructive'
                            : rec.priority === 'medium'
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        {rec.priority === 'high'
                          ? 'Yuksek'
                          : rec.priority === 'medium'
                          ? 'Orta'
                          : 'Dusuk'}
                      </Badge>
                      <div className="flex-1">
                        <div className="font-semibold">{rec.title}</div>
                        <div className="text-sm text-muted-foreground">{rec.description}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600 font-medium">{rec.impact}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Beklenen Iyilestirmeler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Ergonomik Risk Azaltimi</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: '60%' }} />
                      </div>
                      <span className="text-sm font-bold">%60</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Mesafe Tasarrufu</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: '35%' }} />
                      </div>
                      <span className="text-sm font-bold">%35</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Zaman Kazanimi</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500" style={{ width: '25%' }} />
                      </div>
                      <span className="text-sm font-bold">%25</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Verimlilik Artisi</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500" style={{ width: '40%' }} />
                      </div>
                      <span className="text-sm font-bold">%40</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button className="gap-2">
                <FileText className="h-4 w-4" />
                PDF Rapor Olustur
              </Button>
            </div>
          </TabsContent>

          {/* Tab 4: Cumulative Fatigue */}
          <TabsContent value="fatigue" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vardiya Tanimi ve Calisan Secimi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Calisan Secin</Label>
                    <Select value={selectedWorker} onValueChange={setSelectedWorker}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DEMO_WORKERS.map((worker) => (
                          <SelectItem key={worker.id} value={worker.id}>
                            {worker.name} - Boy: {worker.heightCm}cm
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Vardiya Suresi (saat)</Label>
                    <Input
                      type="number"
                      value={shiftHours}
                      onChange={(e) => setShiftHours(Math.max(1, parseInt(e.target.value) || 8))}
                      min={1}
                      max={12}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vardiya Gorevleri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Gorev Adi</TableHead>
                      <TableHead className="text-right">Agirlik (kg)</TableHead>
                      <TableHead className="text-right">Raf Seviyesi</TableHead>
                      <TableHead className="text-right">Tekrar/Saat</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tasks.map((task) => (
                      <TableRow key={task.id}>
                        <TableCell className="font-medium">{task.name}</TableCell>
                        <TableCell className="text-right">{task.weightKg}</TableCell>
                        <TableCell className="text-right">{task.shelfLevel}</TableCell>
                        <TableCell className="text-right">{task.repsPerHour}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell>
                        <Input
                          placeholder="Gorev adi"
                          value={newTask.name || ''}
                          onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={newTask.weightKg || 5}
                          onChange={(e) =>
                            setNewTask({ ...newTask, weightKg: parseFloat(e.target.value) || 5 })
                          }
                          min={0.5}
                          step={0.5}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={newTask.shelfLevel || 3}
                          onChange={(e) =>
                            setNewTask({ ...newTask, shelfLevel: parseInt(e.target.value) || 3 })
                          }
                          min={1}
                          max={5}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={newTask.repsPerHour || 1}
                          onChange={(e) =>
                            setNewTask({ ...newTask, repsPerHour: parseInt(e.target.value) || 1 })
                          }
                          min={1}
                        />
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={addTask}>
                          <Plus className="h-4 w-4 text-green-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <div className="text-xs text-muted-foreground">
                  Raf Seviyeleri: 1=Zemin (~20cm), 2=Diz (~50cm), 3=Bel (~75cm), 4=Omuz (~130cm),
                  5=Ust Raf (~175cm)
                </div>
                <Button onClick={analyzeFatigue} className="w-full">
                  Analiz Yap
                </Button>
              </CardContent>
            </Card>

            {fatigueAnalysis && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Gunluk Toplam Kaldirma</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{totalLifts}</div>
                      <p className="text-xs text-muted-foreground">Adet</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Ortalama Kaldirma Indeksi</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{avgLI.toFixed(2)}</div>
                      <p className="text-xs text-muted-foreground">LI</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Gunluk Kaldirma Yuku</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{dailyLiftingLoad.toFixed(1)}</div>
                      <p className="text-xs text-muted-foreground">Toplam yuk</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Kumulatif Risk Skoru</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{finalCumulativeRisk.toFixed(1)}</div>
                      <div className="mt-1">{getCumulativeRiskBadge(finalCumulativeRisk)}</div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Saatlik Yorgunluk Analizi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Saat</TableHead>
                          <TableHead className="text-right">Kaldirma Sayisi</TableHead>
                          <TableHead className="text-right">Ort. LI</TableHead>
                          <TableHead className="text-right">Yorgunluk Carpani</TableHead>
                          <TableHead className="text-right">Kumulatif Risk</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fatigueAnalysis.map((hourData) => (
                          <TableRow key={hourData.hour}>
                            <TableCell className="font-medium">{hourData.hour}</TableCell>
                            <TableCell className="text-right">{hourData.totalLifts}</TableCell>
                            <TableCell className="text-right">{hourData.avgLI.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                              {hourData.fatigueMultiplier.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              {hourData.cumulativeRisk.toFixed(1)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Yorgunluk Egrisi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {fatigueAnalysis.map((hourData) => {
                        const maxRisk = fatigueAnalysis[fatigueAnalysis.length - 1].cumulativeRisk
                        const widthPercent = (hourData.cumulativeRisk / maxRisk) * 100
                        return (
                          <div key={hourData.hour} className="flex items-center gap-3">
                            <div className="w-12 text-sm font-medium">Saat {hourData.hour}</div>
                            <div className="flex-1 h-8 bg-muted rounded overflow-hidden">
                              <div
                                className={`h-full ${getCumulativeRiskColor(hourData.cumulativeRisk)} transition-all`}
                                style={{ width: `${widthPercent}%` }}
                              />
                            </div>
                            <div className="w-16 text-sm font-semibold text-right">
                              {hourData.cumulativeRisk.toFixed(1)}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Oneriler</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <p className="text-sm">{getFatigueRecommendation(finalCumulativeRisk)}</p>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  )
}
