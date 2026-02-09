'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Trash2, TrendingUp, BarChart3 } from 'lucide-react'
import { ABCClass } from '@/types/database'
import { classifyABCXYZ, type XYZProduct, type XYZAnalysisResult } from '@/lib/warehouse/xyz-classifier'

type DualABCClass = 'AA' | 'AB' | 'AC' | 'BA' | 'BB' | 'BC' | 'CA' | 'CB' | 'CC'

interface Product {
  id: string
  sku: string
  name: string
  annualDemand: number
  unitValue: number
  weight: number
  orderFrequency: number
}

interface AnalyzedProduct extends Product {
  totalValue: number
  valueCumulativePercent: number
  frequencyCumulativePercent: number
  valueClass: ABCClass
  frequencyClass: ABCClass
  dualClass: DualABCClass
  zoneRecommendation: string
}

const DEMO_PRODUCTS: Product[] = [
  { id: '1', sku: 'SOC-001', name: 'Erkek Pamuklu Corap', annualDemand: 15000, unitValue: 12.5, weight: 0.05, orderFrequency: 450 },
  { id: '2', sku: 'SOC-002', name: 'Kadin Bambu Corap', annualDemand: 12000, unitValue: 18.0, weight: 0.04, orderFrequency: 380 },
  { id: '3', sku: 'SOC-003', name: 'Cocuk Spor Corap', annualDemand: 8000, unitValue: 10.0, weight: 0.03, orderFrequency: 520 },
  { id: '4', sku: 'SOC-004', name: 'Termal Kis Corabi', annualDemand: 6000, unitValue: 25.0, weight: 0.08, orderFrequency: 150 },
  { id: '5', sku: 'SOC-005', name: 'Dizalti Kompresyon Corabi', annualDemand: 3000, unitValue: 45.0, weight: 0.1, orderFrequency: 80 },
  { id: '6', sku: 'SOC-006', name: 'Patik Corap', annualDemand: 5000, unitValue: 8.0, weight: 0.02, orderFrequency: 600 },
  { id: '7', sku: 'SOC-007', name: 'Yoga Pilates Corabi', annualDemand: 2500, unitValue: 22.0, weight: 0.04, orderFrequency: 60 },
  { id: '8', sku: 'SOC-008', name: 'Babet Corap (Gorunmez)', annualDemand: 10000, unitValue: 6.5, weight: 0.02, orderFrequency: 700 },
]

const getZoneRecommendation = (dualClass: DualABCClass): string => {
  const recommendations: Record<DualABCClass, string> = {
    'AA': 'Altin Zon - Bel seviyesi, koridora en yakin',
    'AB': 'Birincil Zon - Kolay erisim',
    'BA': 'Birincil Zon - Kolay erisim',
    'AC': 'Ikincil Zon - Orta erisim',
    'CA': 'Ikincil Zon - Orta erisim',
    'BB': 'Ikincil Zon - Orta erisim',
    'BC': 'Ucuncul Zon - Uzak yerlesim',
    'CB': 'Ucuncul Zon - Uzak yerlesim',
    'CC': 'Depolama Zonu - En uzak',
  }
  return recommendations[dualClass]
}

const getDualClassColor = (dualClass: DualABCClass): string => {
  const colors: Record<DualABCClass, string> = {
    'AA': 'bg-red-700 text-white',
    'AB': 'bg-red-500 text-white',
    'BA': 'bg-red-500 text-white',
    'AC': 'bg-orange-400 text-white',
    'CA': 'bg-orange-400 text-white',
    'BB': 'bg-yellow-400 text-black',
    'BC': 'bg-lime-400 text-black',
    'CB': 'bg-lime-400 text-black',
    'CC': 'bg-green-500 text-white',
  }
  return colors[dualClass]
}

export default function ABCAnalysisPage() {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS)
  const [analyzedProducts, setAnalyzedProducts] = useState<AnalyzedProduct[]>([])
  const [showResults, setShowResults] = useState(false)
  const [abThreshold, setAbThreshold] = useState(80)
  const [bcThreshold, setBcThreshold] = useState(95)
  const [xyzResult, setXyzResult] = useState<XYZAnalysisResult | null>(null)
  const [newProduct, setNewProduct] = useState<Omit<Product, 'id'>>({
    sku: '',
    name: '',
    annualDemand: 0,
    unitValue: 0,
    weight: 0,
    orderFrequency: 0,
  })

  const addProduct = () => {
    if (!newProduct.sku || !newProduct.name) return

    const product: Product = {
      ...newProduct,
      id: Date.now().toString(),
    }
    setProducts([...products, product])
    setNewProduct({ sku: '', name: '', annualDemand: 0, unitValue: 0, weight: 0, orderFrequency: 0 })
  }

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id))
  }

  const classifyByThreshold = (cumulativePercent: number): ABCClass => {
    if (cumulativePercent <= abThreshold) return 'A'
    if (cumulativePercent <= bcThreshold) return 'B'
    return 'C'
  }

  const runAnalysis = () => {
    // Step 1: Calculate total value for each product
    const withTotalValue = products.map((p) => ({
      ...p,
      totalValue: p.annualDemand * p.unitValue,
    }))

    // Step 2: Value-based ABC classification
    const sortedByValue = [...withTotalValue].sort((a, b) => b.totalValue - a.totalValue)
    const totalValueSum = sortedByValue.reduce((sum, p) => sum + p.totalValue, 0)
    let cumulativeValue = 0

    const valueClassified = sortedByValue.map((p) => {
      cumulativeValue += p.totalValue
      const valueCumulativePercent = (cumulativeValue / totalValueSum) * 100
      return {
        ...p,
        valueCumulativePercent,
        valueClass: classifyByThreshold(valueCumulativePercent),
      }
    })

    // Step 3: Frequency-based ABC classification
    const sortedByFrequency = [...withTotalValue].sort((a, b) => b.orderFrequency - a.orderFrequency)
    const totalFrequencySum = sortedByFrequency.reduce((sum, p) => sum + p.orderFrequency, 0)
    let cumulativeFrequency = 0

    const frequencyClassified = sortedByFrequency.map((p) => {
      cumulativeFrequency += p.orderFrequency
      const frequencyCumulativePercent = (cumulativeFrequency / totalFrequencySum) * 100
      return {
        id: p.id,
        frequencyCumulativePercent,
        frequencyClass: classifyByThreshold(frequencyCumulativePercent),
      }
    })

    // Step 4: Combine both classifications
    const analyzed: AnalyzedProduct[] = valueClassified.map((p) => {
      const freqData = frequencyClassified.find((f) => f.id === p.id)!
      const dualClass = `${p.valueClass}${freqData.frequencyClass}` as DualABCClass

      return {
        ...p,
        frequencyCumulativePercent: freqData.frequencyCumulativePercent,
        frequencyClass: freqData.frequencyClass,
        dualClass,
        zoneRecommendation: getZoneRecommendation(dualClass),
      }
    })

    setAnalyzedProducts(analyzed)
    setShowResults(true)

    // ABC-XYZ analysis using monthly demand simulation
    const xyzProducts: XYZProduct[] = products.map((p) => {
      // Simulate 12 months of demand based on annual demand with some variation
      const monthlyAvg = p.annualDemand / 12
      const monthlyDemands = Array.from({ length: 12 }, () =>
        Math.max(0, Math.round(monthlyAvg * (0.5 + Math.random())))
      )
      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        monthlyDemands,
        unitValue: p.unitValue,
      }
    })
    const xyzRes = classifyABCXYZ(xyzProducts, abThreshold, bcThreshold)
    setXyzResult(xyzRes)
  }

  // Calculate dual class distribution for 9-cell matrix
  const matrixCells: Record<DualABCClass, AnalyzedProduct[]> = {
    'AA': [], 'AB': [], 'AC': [],
    'BA': [], 'BB': [], 'BC': [],
    'CA': [], 'CB': [], 'CC': [],
  }

  analyzedProducts.forEach((p) => {
    matrixCells[p.dualClass].push(p)
  })

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">ABC Analizi (Cift Kriterli)</h1>
            <p className="text-muted-foreground mt-1">
              Urun degerine ve siparis frekansina gore siniflama
            </p>
          </div>
          <Button onClick={runAnalysis} className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Analiz Yap
          </Button>
        </div>

        {/* Threshold Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Esik Degerleri</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ab-threshold">A/B Esigi (%)</Label>
                <Input
                  id="ab-threshold"
                  type="number"
                  min="0"
                  max="100"
                  value={abThreshold}
                  onChange={(e) => setAbThreshold(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Varsayilan: 80% (ilk %80 kumulatif deger A sinifi)
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bc-threshold">B/C Esigi (%)</Label>
                <Input
                  id="bc-threshold"
                  type="number"
                  min="0"
                  max="100"
                  value={bcThreshold}
                  onChange={(e) => setBcThreshold(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Varsayilan: 95% (ilk %95 kumulatif deger A+B sinifi)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Input section */}
        <Card>
          <CardHeader>
            <CardTitle>Urun Listesi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add product form */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
              <Input
                placeholder="SKU"
                value={newProduct.sku}
                onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
              />
              <Input
                placeholder="Urun Adi"
                className="md:col-span-2"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Yillik Talep"
                value={newProduct.annualDemand || ''}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, annualDemand: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Birim Deger (TL)"
                value={newProduct.unitValue || ''}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, unitValue: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Agirlik (kg)"
                value={newProduct.weight || ''}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, weight: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Siparis Frekans"
                value={newProduct.orderFrequency || ''}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, orderFrequency: Number(e.target.value) })
                }
              />
            </div>
            <Button onClick={addProduct} className="gap-2">
              <Plus className="h-4 w-4" />
              Ekle
            </Button>

            {/* Products table */}
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Urun Adi</TableHead>
                    <TableHead className="text-right">Yillik Talep</TableHead>
                    <TableHead className="text-right">Birim Deger (TL)</TableHead>
                    <TableHead className="text-right">Agirlik (kg)</TableHead>
                    <TableHead className="text-right">Siparis Frekans</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.sku}</TableCell>
                      <TableCell>{product.name}</TableCell>
                      <TableCell className="text-right">{product.annualDemand.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{product.unitValue.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{product.weight.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{product.orderFrequency}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteProduct(product.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Results section */}
        {showResults && (
          <>
            {/* 9-Cell Dual Matrix */}
            <Card>
              <CardHeader>
                <CardTitle>9 Hucre Cift Kriter Matrisi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="border p-2 bg-muted/50 text-sm font-semibold">
                          Deger / Frekans
                        </th>
                        <th className="border p-2 bg-red-100 text-sm font-semibold">A (Yuksek Frekans)</th>
                        <th className="border p-2 bg-yellow-100 text-sm font-semibold">B (Orta Frekans)</th>
                        <th className="border p-2 bg-green-100 text-sm font-semibold">C (Dusuk Frekans)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border p-2 bg-red-100 text-sm font-semibold">A (Yuksek Deger)</td>
                        <td className={`border p-4 ${getDualClassColor('AA')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">AA ({matrixCells.AA.length})</div>
                            <div className="text-xs opacity-90">Altin Zon</div>
                            <div className="text-xs opacity-75">Bel seviyesi, koridora en yakin</div>
                          </div>
                        </td>
                        <td className={`border p-4 ${getDualClassColor('AB')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">AB ({matrixCells.AB.length})</div>
                            <div className="text-xs opacity-90">Birincil Zon</div>
                            <div className="text-xs opacity-75">Kolay erisim</div>
                          </div>
                        </td>
                        <td className={`border p-4 ${getDualClassColor('AC')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">AC ({matrixCells.AC.length})</div>
                            <div className="text-xs opacity-90">Ikincil Zon</div>
                            <div className="text-xs opacity-75">Orta erisim</div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="border p-2 bg-yellow-100 text-sm font-semibold">B (Orta Deger)</td>
                        <td className={`border p-4 ${getDualClassColor('BA')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">BA ({matrixCells.BA.length})</div>
                            <div className="text-xs opacity-90">Birincil Zon</div>
                            <div className="text-xs opacity-75">Kolay erisim</div>
                          </div>
                        </td>
                        <td className={`border p-4 ${getDualClassColor('BB')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">BB ({matrixCells.BB.length})</div>
                            <div className="text-xs opacity-90">Ikincil Zon</div>
                            <div className="text-xs opacity-75">Orta erisim</div>
                          </div>
                        </td>
                        <td className={`border p-4 ${getDualClassColor('BC')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">BC ({matrixCells.BC.length})</div>
                            <div className="text-xs opacity-90">Ucuncul Zon</div>
                            <div className="text-xs opacity-75">Uzak yerlesim</div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="border p-2 bg-green-100 text-sm font-semibold">C (Dusuk Deger)</td>
                        <td className={`border p-4 ${getDualClassColor('CA')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">CA ({matrixCells.CA.length})</div>
                            <div className="text-xs opacity-90">Ikincil Zon</div>
                            <div className="text-xs opacity-75">Orta erisim</div>
                          </div>
                        </td>
                        <td className={`border p-4 ${getDualClassColor('CB')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">CB ({matrixCells.CB.length})</div>
                            <div className="text-xs opacity-90">Ucuncul Zon</div>
                            <div className="text-xs opacity-75">Uzak yerlesim</div>
                          </div>
                        </td>
                        <td className={`border p-4 ${getDualClassColor('CC')}`}>
                          <div className="space-y-1">
                            <div className="font-bold text-lg">CC ({matrixCells.CC.length})</div>
                            <div className="text-xs opacity-90">Depolama Zonu</div>
                            <div className="text-xs opacity-75">En uzak</div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Altin Zon (AA)</CardTitle>
                  <Badge className="bg-red-700">AA</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{matrixCells.AA.length} Urun</div>
                  <p className="text-xs text-muted-foreground">
                    En yuksek deger ve frekans
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Birincil Zon (AB/BA)</CardTitle>
                  <Badge className="bg-red-500">A*</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {matrixCells.AB.length + matrixCells.BA.length} Urun
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Yuksek oncelikli urunler
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Depolama Zonu (CC)</CardTitle>
                  <Badge className="bg-green-500">CC</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{matrixCells.CC.length} Urun</div>
                  <p className="text-xs text-muted-foreground">
                    Dusuk deger ve frekans
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Analysis results table */}
            <Card>
              <CardHeader>
                <CardTitle>Detayli ABC Analiz Sonuclari</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU</TableHead>
                        <TableHead>Urun</TableHead>
                        <TableHead className="text-right">Toplam Deger</TableHead>
                        <TableHead className="text-right">Siparis Frekans</TableHead>
                        <TableHead className="text-center">Deger Sinif</TableHead>
                        <TableHead className="text-center">Frekans Sinif</TableHead>
                        <TableHead className="text-center">Cift Sinif</TableHead>
                        <TableHead>Zon Tavsiyesi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analyzedProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.sku}</TableCell>
                          <TableCell>{product.name}</TableCell>
                          <TableCell className="text-right font-semibold">
                            {product.totalValue.toLocaleString()} TL
                          </TableCell>
                          <TableCell className="text-right">
                            {product.orderFrequency}/yil
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={
                                product.valueClass === 'A'
                                  ? 'destructive'
                                  : product.valueClass === 'B'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {product.valueClass}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={
                                product.frequencyClass === 'A'
                                  ? 'destructive'
                                  : product.frequencyClass === 'B'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {product.frequencyClass}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={getDualClassColor(product.dualClass)}>
                              {product.dualClass}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {product.zoneRecommendation}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* ABC-XYZ 9-Cell Matrix */}
            {xyzResult && (
              <Card>
                <CardHeader>
                  <CardTitle>ABC-XYZ Cifte Siniflandirma Matrisi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th className="border p-2 bg-muted/50 text-sm font-semibold">ABC / XYZ</th>
                          <th className="border p-2 bg-blue-100 text-sm font-semibold">X (Stabil, CoV&lt;0.5)</th>
                          <th className="border p-2 bg-purple-100 text-sm font-semibold">Y (Degisken, 0.5-1.0)</th>
                          <th className="border p-2 bg-pink-100 text-sm font-semibold">Z (Cok Degisken, &gt;1.0)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(['A', 'B', 'C'] as const).map((abc) => (
                          <tr key={abc}>
                            <td className={`border p-2 text-sm font-semibold ${abc === 'A' ? 'bg-red-100' : abc === 'B' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                              {abc} ({abc === 'A' ? 'Yuksek Deger' : abc === 'B' ? 'Orta Deger' : 'Dusuk Deger'})
                            </td>
                            {(['X', 'Y', 'Z'] as const).map((xyz) => {
                              const key = `${abc}${xyz}`
                              const count = xyzResult.matrixCounts[key] || 0
                              const policy = xyzResult.matrixPolicies[key] || ''
                              const bgColor = abc === 'A' && xyz === 'X' ? 'bg-blue-200'
                                : abc === 'A' ? 'bg-blue-100'
                                : abc === 'B' && xyz === 'X' ? 'bg-purple-100'
                                : abc === 'C' && xyz === 'Z' ? 'bg-pink-200'
                                : 'bg-muted/30'
                              return (
                                <td key={key} className={`border p-3 ${bgColor}`}>
                                  <div className="font-bold text-lg">{key} ({count})</div>
                                  <div className="text-xs text-muted-foreground mt-1">{policy}</div>
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* XYZ Results Table */}
                  <div className="mt-6 border rounded-lg overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>SKU</TableHead>
                          <TableHead>Urun</TableHead>
                          <TableHead className="text-right">Ort. Talep/Ay</TableHead>
                          <TableHead className="text-right">Std Sapma</TableHead>
                          <TableHead className="text-right">CoV</TableHead>
                          <TableHead className="text-center">ABC</TableHead>
                          <TableHead className="text-center">XYZ</TableHead>
                          <TableHead className="text-center">Sinif</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {xyzResult.products.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-medium">{p.sku}</TableCell>
                            <TableCell>{p.name}</TableCell>
                            <TableCell className="text-right">{p.meanDemand}</TableCell>
                            <TableCell className="text-right">{p.stdDev}</TableCell>
                            <TableCell className="text-right">{p.coefficientOfVariation}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant={p.abcClass === 'A' ? 'destructive' : p.abcClass === 'B' ? 'default' : 'secondary'}>
                                {p.abcClass}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline">{p.xyzClass}</Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge className="bg-primary/10 text-primary">{p.combinedClass}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Dual Pareto chart visualization */}
            <Card>
              <CardHeader>
                <CardTitle>Cift Pareto Grafigi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Degere Gore Kumulatif</h3>
                    <div className="space-y-2">
                      {analyzedProducts.map((product, index) => (
                        <div key={`value-${product.id}`} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{product.name}</span>
                            <span className="text-muted-foreground">
                              {product.valueCumulativePercent.toFixed(1)}%
                            </span>
                          </div>
                          <div className="relative h-4 bg-muted rounded overflow-hidden">
                            <div
                              className={`h-full ${
                                product.valueClass === 'A'
                                  ? 'bg-red-500'
                                  : product.valueClass === 'B'
                                  ? 'bg-yellow-500'
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${product.valueCumulativePercent}%` }}
                            />
                            {index === 0 && (
                              <>
                                <div
                                  className="absolute top-0 bottom-0 w-0.5 bg-black"
                                  style={{ left: `${abThreshold}%` }}
                                >
                                  <div className="absolute -top-5 left-1 text-xs font-semibold whitespace-nowrap">
                                    {abThreshold}%
                                  </div>
                                </div>
                                <div
                                  className="absolute top-0 bottom-0 w-0.5 bg-gray-600"
                                  style={{ left: `${bcThreshold}%` }}
                                >
                                  <div className="absolute -top-5 left-1 text-xs font-semibold whitespace-nowrap">
                                    {bcThreshold}%
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="text-sm font-semibold mb-2">Frekansa Gore Kumulatif</h3>
                    <div className="space-y-2">
                      {[...analyzedProducts]
                        .sort((a, b) => b.orderFrequency - a.orderFrequency)
                        .map((product, index) => (
                          <div key={`freq-${product.id}`} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium">{product.name}</span>
                              <span className="text-muted-foreground">
                                {product.frequencyCumulativePercent.toFixed(1)}%
                              </span>
                            </div>
                            <div className="relative h-4 bg-muted rounded overflow-hidden">
                              <div
                                className={`h-full ${
                                  product.frequencyClass === 'A'
                                    ? 'bg-red-500'
                                    : product.frequencyClass === 'B'
                                    ? 'bg-yellow-500'
                                    : 'bg-green-500'
                                }`}
                                style={{ width: `${product.frequencyCumulativePercent}%` }}
                              />
                              {index === 0 && (
                                <>
                                  <div
                                    className="absolute top-0 bottom-0 w-0.5 bg-black"
                                    style={{ left: `${abThreshold}%` }}
                                  >
                                    <div className="absolute -top-5 left-1 text-xs font-semibold whitespace-nowrap">
                                      {abThreshold}%
                                    </div>
                                  </div>
                                  <div
                                    className="absolute top-0 bottom-0 w-0.5 bg-gray-600"
                                    style={{ left: `${bcThreshold}%` }}
                                  >
                                    <div className="absolute -top-5 left-1 text-xs font-semibold whitespace-nowrap">
                                      {bcThreshold}%
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  )
}
