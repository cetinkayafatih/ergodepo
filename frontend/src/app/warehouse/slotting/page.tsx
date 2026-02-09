'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { Calculator, Plus, Trash2, ArrowRight, TrendingDown, Package, Layers } from 'lucide-react'
import { toast } from 'sonner'
import { ReferenceCard } from '@/components/ui/reference-card'

interface SlottingProduct {
  id: string
  name: string
  sku: string
  weight: number
  abcClass: 'A' | 'B' | 'C'
  annualDemand: number
  currentLevel: number
}

interface SlottingResult {
  productId: string
  productName: string
  weight: number
  abcClass: string
  currentLevel: number
  recommendedLevel: number
  priorityScore: number
  reason: string
}

interface OptimizationResult {
  products: SlottingResult[]
  currentAvgErgoScore: number
  optimizedAvgErgoScore: number
  improvementPercent: number
  summary: { moved: number; stayed: number; total: number; goldenZoneProducts: number }
}

const DEMO_PRODUCTS: SlottingProduct[] = [
  { id: '1', name: 'Motor Yagi 5L', sku: 'MY-001', weight: 5, abcClass: 'A', annualDemand: 12000, currentLevel: 4 },
  { id: '2', name: 'Fren Balatasi Set', sku: 'FB-012', weight: 2, abcClass: 'A', annualDemand: 8500, currentLevel: 5 },
  { id: '3', name: 'Aku 12V 60Ah', sku: 'AK-003', weight: 18, abcClass: 'A', annualDemand: 6000, currentLevel: 3 },
  { id: '4', name: 'Hava Filtresi', sku: 'HF-045', weight: 0.5, abcClass: 'B', annualDemand: 3200, currentLevel: 1 },
  { id: '5', name: 'Silecek Seti', sku: 'SS-022', weight: 0.8, abcClass: 'B', annualDemand: 2800, currentLevel: 2 },
  { id: '6', name: 'Amortisör Cift', sku: 'AM-007', weight: 12, abcClass: 'B', annualDemand: 1500, currentLevel: 5 },
  { id: '7', name: 'Radyator Suyu 3L', sku: 'RS-011', weight: 3.5, abcClass: 'C', annualDemand: 800, currentLevel: 2 },
  { id: '8', name: 'Çekme Halatı 5m', sku: 'CH-033', weight: 1.2, abcClass: 'C', annualDemand: 400, currentLevel: 3 },
]

const LEVEL_COLORS: Record<number, string> = {
  1: '#94a3b8',
  2: '#22c55e',
  3: '#22c55e',
  4: '#eab308',
  5: '#f97316',
}

const LEVEL_LABELS: Record<number, string> = {
  1: 'Alt (Zemin)',
  2: 'Altin Zon',
  3: 'Altin Zon',
  4: 'Ust',
  5: 'En Ust',
}

const ABC_COLORS: Record<string, string> = {
  A: 'bg-red-100 text-red-800',
  B: 'bg-yellow-100 text-yellow-800',
  C: 'bg-green-100 text-green-800',
}

// Client-side slotting optimization (mirrors backend logic)
function optimizeSlotting(products: SlottingProduct[]): OptimizationResult {
  if (products.length === 0) {
    return {
      products: [],
      currentAvgErgoScore: 0,
      optimizedAvgErgoScore: 0,
      improvementPercent: 0,
      summary: { moved: 0, stayed: 0, total: 0, goldenZoneProducts: 0 },
    }
  }

  const maxDemand = Math.max(...products.map((p) => p.annualDemand))
  const maxLevels = 5
  const goldenMin = 2
  const goldenMax = 3

  function abcRank(cls: string): number {
    return cls === 'A' ? 1.0 : cls === 'B' ? 0.5 : 0.2
  }

  function ergoPenalty(weight: number, level: number): number {
    let zoneDistance: number
    if (goldenMin <= level && level <= goldenMax) {
      zoneDistance = 0
    } else if (level < goldenMin) {
      zoneDistance = (goldenMin - level) / maxLevels
    } else {
      zoneDistance = (level - goldenMax) / maxLevels
    }
    const weightFactor = Math.min(weight / 25, 1)
    if (weight > 15 && level > goldenMax) return (0.3 + zoneDistance) * (1 + weightFactor * 2)
    if (weight < 5 && level === 1) return 0.1 + zoneDistance * 0.5
    return zoneDistance * (1 + weightFactor)
  }

  const results: SlottingResult[] = []
  let currentErgoTotal = 0
  let optimizedErgoTotal = 0

  for (const p of products) {
    const priorityScore =
      abcRank(p.abcClass) * 0.4 +
      (p.annualDemand / maxDemand) * 0.4 +
      Math.max(0, 1 - p.weight / 25) * 0.2

    let recommendedLevel: number
    let reason: string

    if (p.weight > 20) {
      recommendedLevel = 1
      reason = 'Agir urun (>20kg) - alt rafa yerlestirildi'
    } else if (p.weight > 15) {
      if (priorityScore > 0.7) {
        recommendedLevel = goldenMin
        reason = `Agir ama yuksek oncelikli - altin zon alt siniri (seviye ${goldenMin})`
      } else {
        recommendedLevel = 1
        reason = 'Agir urun (>15kg) - alt rafa yerlestirildi'
      }
    } else if (priorityScore > 0.7) {
      recommendedLevel = goldenMin
      reason = `Yuksek oncelikli (A sinifi, yuksek frekans) - altin zon (seviye ${goldenMin})`
    } else if (priorityScore > 0.5) {
      recommendedLevel = goldenMax
      reason = `Orta-yuksek oncelikli - altin zon (seviye ${goldenMax})`
    } else if (priorityScore > 0.3) {
      recommendedLevel = Math.min(goldenMax + 1, maxLevels)
      reason = `Orta oncelikli - altin zon ustu (seviye ${Math.min(goldenMax + 1, maxLevels)})`
    } else if (p.weight < 5) {
      recommendedLevel = maxLevels
      reason = `Dusuk oncelikli, hafif urun - ust raf (seviye ${maxLevels})`
    } else {
      recommendedLevel = Math.min(goldenMax + 1, maxLevels)
      reason = `Dusuk oncelikli - ust raf (seviye ${Math.min(goldenMax + 1, maxLevels)})`
    }

    const interactionWeight = 0.5 + priorityScore
    currentErgoTotal += ergoPenalty(p.weight, p.currentLevel) * interactionWeight
    optimizedErgoTotal += ergoPenalty(p.weight, recommendedLevel) * interactionWeight

    results.push({
      productId: p.id,
      productName: p.name,
      weight: p.weight,
      abcClass: p.abcClass,
      currentLevel: p.currentLevel,
      recommendedLevel,
      priorityScore: Math.round(priorityScore * 100) / 100,
      reason,
    })
  }

  const n = products.length
  const currentAvg = currentErgoTotal / n
  const optimizedAvg = optimizedErgoTotal / n
  const improvement = currentAvg > 0 ? ((currentAvg - optimizedAvg) / currentAvg) * 100 : 0

  return {
    products: results,
    currentAvgErgoScore: Math.round(currentAvg * 1000) / 1000,
    optimizedAvgErgoScore: Math.round(optimizedAvg * 1000) / 1000,
    improvementPercent: Math.round(improvement * 10) / 10,
    summary: {
      moved: results.filter((r) => r.currentLevel !== r.recommendedLevel).length,
      stayed: results.filter((r) => r.currentLevel === r.recommendedLevel).length,
      total: n,
      goldenZoneProducts: results.filter((r) => r.recommendedLevel >= goldenMin && r.recommendedLevel <= goldenMax).length,
    },
  }
}

export default function SlottingPage() {
  const [products, setProducts] = useState<SlottingProduct[]>(DEMO_PRODUCTS)
  const [result, setResult] = useState<OptimizationResult | null>(null)

  const handleOptimize = () => {
    if (products.length === 0) {
      toast.error('En az bir urun ekleyin')
      return
    }
    const res = optimizeSlotting(products)
    setResult(res)
    toast.success(`Optimizasyon tamamlandi! %${res.improvementPercent} iyilesme`)
  }

  const addProduct = () => {
    const newId = (products.length + 1).toString()
    setProducts([
      ...products,
      {
        id: newId,
        name: `Urun ${newId}`,
        sku: `SKU-${newId.padStart(3, '0')}`,
        weight: 5,
        abcClass: 'B',
        annualDemand: 1000,
        currentLevel: 3,
      },
    ])
  }

  const removeProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id))
    setResult(null)
  }

  const updateProduct = (id: string, field: keyof SlottingProduct, value: string | number) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, [field]: value } : p)))
    setResult(null)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Slotting Optimizasyonu</h1>
            <p className="text-muted-foreground mt-1">
              ABC sinifi, agirlik ve frekans bazli otomatik raf atamasi
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={addProduct}>
              <Plus className="mr-2 h-4 w-4" />
              Urun Ekle
            </Button>
            <Button onClick={handleOptimize}>
              <Calculator className="mr-2 h-4 w-4" />
              Optimize Et
            </Button>
          </div>
        </div>

        {/* Product Input Table */}
        <Card>
          <CardHeader>
            <CardTitle>Urun Listesi</CardTitle>
            <CardDescription>Depodaki urunleri ve mevcut raf seviyelerini girin</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Urun Adi</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Agirlik (kg)</TableHead>
                    <TableHead>ABC Sinifi</TableHead>
                    <TableHead>Yillik Talep</TableHead>
                    <TableHead>Mevcut Raf</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Input
                          value={product.name}
                          onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                          className="h-8 w-40"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={product.sku}
                          onChange={(e) => updateProduct(product.id, 'sku', e.target.value)}
                          className="h-8 w-24"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={product.weight}
                          onChange={(e) => updateProduct(product.id, 'weight', Number(e.target.value))}
                          className="h-8 w-20"
                          min={0}
                          step={0.5}
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={product.abcClass}
                          onValueChange={(v) => updateProduct(product.id, 'abcClass', v)}
                        >
                          <SelectTrigger className="h-8 w-20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A">A</SelectItem>
                            <SelectItem value="B">B</SelectItem>
                            <SelectItem value="C">C</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={product.annualDemand}
                          onChange={(e) => updateProduct(product.id, 'annualDemand', Number(e.target.value))}
                          className="h-8 w-24"
                          min={0}
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={product.currentLevel.toString()}
                          onValueChange={(v) => updateProduct(product.id, 'currentLevel', Number(v))}
                        >
                          <SelectTrigger className="h-8 w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[1, 2, 3, 4, 5].map((level) => (
                              <SelectItem key={level} value={level.toString()}>
                                Seviye {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProduct(product.id)}
                          className="h-8 w-8 p-0 text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <>
            {/* Summary KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingDown className="mx-auto h-6 w-6 text-green-600 mb-2" />
                  <div className="text-3xl font-bold text-green-600">%{result.improvementPercent}</div>
                  <p className="text-sm text-muted-foreground">Ergonomik Iyilesme</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Package className="mx-auto h-6 w-6 text-blue-600 mb-2" />
                  <div className="text-3xl font-bold text-blue-600">{result.summary.moved}</div>
                  <p className="text-sm text-muted-foreground">Tasinacak Urun</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Layers className="mx-auto h-6 w-6 text-amber-600 mb-2" />
                  <div className="text-3xl font-bold text-amber-600">{result.summary.goldenZoneProducts}</div>
                  <p className="text-sm text-muted-foreground">Altin Zon Urunu</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-xs text-muted-foreground mb-1">Ergo Skor</div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-lg font-bold text-red-500">{result.currentAvgErgoScore}</span>
                    <ArrowRight className="h-4 w-4" />
                    <span className="text-lg font-bold text-green-600">{result.optimizedAvgErgoScore}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Mevcut → Onerilen</p>
                </CardContent>
              </Card>
            </div>

            {/* Optimization Results Table */}
            <Card>
              <CardHeader>
                <CardTitle>Optimizasyon Sonuclari</CardTitle>
                <CardDescription>Her urun icin mevcut ve onerilen raf seviyeleri</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Urun</TableHead>
                        <TableHead>Agirlik</TableHead>
                        <TableHead>ABC</TableHead>
                        <TableHead>Oncelik</TableHead>
                        <TableHead>Mevcut Raf</TableHead>
                        <TableHead></TableHead>
                        <TableHead>Onerilen Raf</TableHead>
                        <TableHead>Aciklama</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.products.map((r) => {
                        const changed = r.currentLevel !== r.recommendedLevel
                        return (
                          <TableRow key={r.productId} className={changed ? 'bg-green-50/50' : ''}>
                            <TableCell className="font-medium">{r.productName}</TableCell>
                            <TableCell>{r.weight} kg</TableCell>
                            <TableCell>
                              <Badge className={ABC_COLORS[r.abcClass]} variant="secondary">{r.abcClass}</Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm">{r.priorityScore}</span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" style={{ borderColor: LEVEL_COLORS[r.currentLevel] }}>
                                Seviye {r.currentLevel}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {changed ? (
                                <ArrowRight className="h-4 w-4 text-green-600" />
                              ) : (
                                <span className="text-xs text-muted-foreground">Ayni</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge
                                style={{
                                  backgroundColor: changed ? '#dcfce7' : undefined,
                                  color: changed ? '#166534' : undefined,
                                  borderColor: LEVEL_COLORS[r.recommendedLevel],
                                }}
                                variant={changed ? 'secondary' : 'outline'}
                              >
                                Seviye {r.recommendedLevel} ({LEVEL_LABELS[r.recommendedLevel]})
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs max-w-[200px] text-muted-foreground">{r.reason}</TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Rack Visualization */}
            <Card>
              <CardHeader>
                <CardTitle>Raf Gorsellemesi</CardTitle>
                <CardDescription>Mevcut vs Onerilen yerlesim (yan yana)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-8">
                  {/* Current Layout */}
                  <div>
                    <h3 className="text-sm font-medium text-center mb-3 text-red-600">Mevcut Yerlesim</h3>
                    <div className="space-y-1">
                      {[5, 4, 3, 2, 1].map((level) => {
                        const productsAtLevel = result.products.filter((r) => r.currentLevel === level)
                        return (
                          <div key={level} className="flex items-center gap-2">
                            <span className="text-xs w-16 text-right text-muted-foreground">
                              Seviye {level}
                            </span>
                            <div
                              className="flex-1 min-h-[36px] rounded border-2 flex flex-wrap gap-1 p-1 items-center"
                              style={{
                                borderColor: LEVEL_COLORS[level],
                                backgroundColor: level >= 2 && level <= 3 ? '#f0fdf440' : '#f9fafb',
                              }}
                            >
                              {productsAtLevel.map((p) => (
                                <span
                                  key={p.productId}
                                  className={`text-[10px] px-1.5 py-0.5 rounded ${ABC_COLORS[p.abcClass]}`}
                                >
                                  {p.productName.substring(0, 12)}
                                </span>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Optimized Layout */}
                  <div>
                    <h3 className="text-sm font-medium text-center mb-3 text-green-600">Onerilen Yerlesim</h3>
                    <div className="space-y-1">
                      {[5, 4, 3, 2, 1].map((level) => {
                        const productsAtLevel = result.products.filter((r) => r.recommendedLevel === level)
                        return (
                          <div key={level} className="flex items-center gap-2">
                            <span className="text-xs w-16 text-right text-muted-foreground">
                              Seviye {level}
                            </span>
                            <div
                              className="flex-1 min-h-[36px] rounded border-2 flex flex-wrap gap-1 p-1 items-center"
                              style={{
                                borderColor: LEVEL_COLORS[level],
                                backgroundColor: level >= 2 && level <= 3 ? '#f0fdf440' : '#f9fafb',
                              }}
                            >
                              {productsAtLevel.map((p) => (
                                <span
                                  key={p.productId}
                                  className={`text-[10px] px-1.5 py-0.5 rounded ${ABC_COLORS[p.abcClass]}`}
                                >
                                  {p.productName.substring(0, 12)}
                                </span>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <div className="h-3 w-6 rounded border-2" style={{ borderColor: LEVEL_COLORS[2], backgroundColor: '#f0fdf440' }} />
                    <span>Altin Zon (Seviye 2-3)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`px-1.5 py-0.5 rounded ${ABC_COLORS.A}`}>A</span>
                    <span className={`px-1.5 py-0.5 rounded ${ABC_COLORS.B}`}>B</span>
                    <span className={`px-1.5 py-0.5 rounded ${ABC_COLORS.C}`}>C</span>
                    <span>ABC Sinifi</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Reference */}
        <ReferenceCard
          title="Bilimsel Kaynaklar"
          references={[
            'Bartholdi, J.J. & Hackman, S.T. (2019). Warehouse & Distribution Science. Georgia Tech.',
            'Petersen, C.G. & Aase, G. (2004). A comparison of picking, storage, and routing policies. IJPE, 92(1), 11-19.',
            'De Koster, R. et al. (2007). Design and control of warehouse order picking. EJOR, 182(2), 481-501.',
          ]}
        />
      </div>
    </AppLayout>
  )
}
