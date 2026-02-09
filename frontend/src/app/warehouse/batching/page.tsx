'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ergoBatching, type BatchItem } from '@/lib/warehouse/ergo-batching'
import { Calculator, RotateCcw, Plus, Trash2, Package } from 'lucide-react'
import { toast } from 'sonner'

const DEMO_ITEMS: BatchItem[] = [
  { orderId: 'S001', productName: 'Motor Yagi 5L', weight: 5, locationX: 2, locationY: 3, shelfLevel: 2, quantity: 2 },
  { orderId: 'S001', productName: 'Filtre Seti', weight: 0.5, locationX: 3, locationY: 3, shelfLevel: 3, quantity: 1 },
  { orderId: 'S002', productName: 'Akku 12V', weight: 8, locationX: 5, locationY: 1, shelfLevel: 1, quantity: 1 },
  { orderId: 'S002', productName: 'Kablo Seti', weight: 1.2, locationX: 5, locationY: 2, shelfLevel: 3, quantity: 3 },
  { orderId: 'S003', productName: 'Boya Kutusu 10L', weight: 12, locationX: 8, locationY: 4, shelfLevel: 1, quantity: 1 },
  { orderId: 'S003', productName: 'Rulo Set', weight: 0.3, locationX: 8, locationY: 5, shelfLevel: 4, quantity: 2 },
  { orderId: 'S004', productName: 'Civata Paketi', weight: 2, locationX: 12, locationY: 2, shelfLevel: 2, quantity: 5 },
  { orderId: 'S005', productName: 'Hortum 20m', weight: 4, locationX: 15, locationY: 6, shelfLevel: 1, quantity: 1 },
  { orderId: 'S005', productName: 'Baglanti Parcasi', weight: 0.8, locationX: 15, locationY: 7, shelfLevel: 3, quantity: 4 },
  { orderId: 'S006', productName: 'Cimento 25kg', weight: 25, locationX: 18, locationY: 1, shelfLevel: 1, quantity: 1 },
]

export default function BatchingPage() {
  const [items, setItems] = useState<BatchItem[]>(DEMO_ITEMS)
  const [maxBatchWeight, setMaxBatchWeight] = useState(23)
  const [maxItemsPerBatch, setMaxItemsPerBatch] = useState(10)
  const [result, setResult] = useState<ReturnType<typeof ergoBatching> | null>(null)

  const handleCalculate = () => {
    const res = ergoBatching(items, maxBatchWeight, maxItemsPerBatch)
    setResult(res)
    toast.success(`${res.totalBatches} batch olusturuldu`)
  }

  const handleReset = () => {
    setItems(DEMO_ITEMS)
    setResult(null)
  }

  const addItem = () => {
    setItems([
      ...items,
      {
        orderId: `S${String(items.length + 1).padStart(3, '0')}`,
        productName: '',
        weight: 1,
        locationX: 0,
        locationY: 0,
        shelfLevel: 2,
        quantity: 1,
      },
    ])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof BatchItem, value: string | number) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [field]: value }
    setItems(updated)
  }

  const getErgoColor = (score: number) => {
    if (score < 30) return 'bg-green-100 text-green-800'
    if (score < 50) return 'bg-yellow-100 text-yellow-800'
    if (score < 70) return 'bg-orange-100 text-orange-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Ergonomik Siparis Harmanlama</h2>
            <p className="text-muted-foreground">
              NIOSH RWL ve kumulatif yuk bazli akilli batch olusturma
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Sifirla
            </Button>
          </div>
        </div>

        {/* Parameters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Batch Parametreleri</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-6">
            <div className="space-y-2">
              <Label>Maks Batch Agirligi (kg)</Label>
              <Input
                type="number"
                min="1"
                value={maxBatchWeight}
                onChange={(e) => setMaxBatchWeight(Number(e.target.value) || 23)}
                className="w-32"
              />
              <p className="text-xs text-muted-foreground">NIOSH sabit: 23 kg</p>
            </div>
            <div className="space-y-2">
              <Label>Maks Urun/Batch</Label>
              <Input
                type="number"
                min="1"
                value={maxItemsPerBatch}
                onChange={(e) => setMaxItemsPerBatch(Number(e.target.value) || 10)}
                className="w-32"
              />
            </div>
          </CardContent>
        </Card>

        {/* Items Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Siparis Kalemleri</CardTitle>
              <CardDescription>{items.length} urun</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={addItem}>
              <Plus className="mr-2 h-4 w-4" />
              Ekle
            </Button>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Siparis</TableHead>
                    <TableHead>Urun</TableHead>
                    <TableHead>Agirlik (kg)</TableHead>
                    <TableHead>Konum X</TableHead>
                    <TableHead>Konum Y</TableHead>
                    <TableHead>Raf</TableHead>
                    <TableHead>Adet</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Input
                          value={item.orderId}
                          onChange={(e) => updateItem(i, 'orderId', e.target.value)}
                          className="w-20 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={item.productName}
                          onChange={(e) => updateItem(i, 'productName', e.target.value)}
                          className="w-36 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number" min="0" step="0.1"
                          value={item.weight}
                          onChange={(e) => updateItem(i, 'weight', Number(e.target.value))}
                          className="w-20 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number" min="0"
                          value={item.locationX}
                          onChange={(e) => updateItem(i, 'locationX', Number(e.target.value))}
                          className="w-16 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number" min="0"
                          value={item.locationY}
                          onChange={(e) => updateItem(i, 'locationY', Number(e.target.value))}
                          className="w-16 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number" min="1" max="5"
                          value={item.shelfLevel}
                          onChange={(e) => updateItem(i, 'shelfLevel', Number(e.target.value))}
                          className="w-16 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number" min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))}
                          className="w-16 h-8"
                        />
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => removeItem(i)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Button className="w-full" size="lg" onClick={handleCalculate}>
          <Calculator className="mr-2 h-5 w-5" />
          Batch Olustur
        </Button>

        {/* Results */}
        {result && (
          <>
            {/* Summary KPIs */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-primary">{result.totalBatches}</div>
                  <p className="text-sm text-muted-foreground">Toplam Batch</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold">{result.avgErgoScore}</div>
                  <p className="text-sm text-muted-foreground">Ort. Ergo Skor (0-100)</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold">{result.totalWalkingDistance}m</div>
                  <p className="text-sm text-muted-foreground">Toplam Yurume</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold">{result.totalLifts}</div>
                  <p className="text-sm text-muted-foreground">Toplam Kaldirma</p>
                </CardContent>
              </Card>
            </div>

            {/* Recommendation */}
            <Card>
              <CardContent className="p-4">
                <p className="text-sm">{result.recommendation}</p>
              </CardContent>
            </Card>

            {/* Batch Details */}
            <div className="grid gap-4 md:grid-cols-2">
              {result.batches.map((batch) => (
                <Card key={batch.batchId}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Batch {batch.batchId}
                      </CardTitle>
                      <Badge className={getErgoColor(batch.ergoScore)} variant="secondary">
                        Ergo: {batch.ergoScore}
                      </Badge>
                    </div>
                    <CardDescription>
                      {batch.totalWeight.toFixed(1)} kg | {batch.totalItems} urun | {batch.walkingDistance}m yurume
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {batch.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm rounded bg-muted/50 px-2 py-1">
                          <span>{item.productName} ({item.orderId})</span>
                          <span className="text-muted-foreground">
                            {item.weight}kg x{item.quantity} | Raf {item.shelfLevel}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
