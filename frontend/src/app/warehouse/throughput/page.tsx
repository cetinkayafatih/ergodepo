'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  calculateThroughput,
  POLICY_LABELS,
  type ThroughputInput,
} from '@/lib/warehouse/throughput-calculator'
import { Calculator, RotateCcw, Timer, Footprints, Package, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import dynamic from 'next/dynamic'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

const initialInput: ThroughputInput = {
  warehouseWidth: 50,
  warehouseLength: 80,
  aisleCount: 10,
  aisleLength: 30,
  aisleWidth: 2.5,
  workerCount: 5,
  avgWalkingSpeed: 1.0,
  avgPickTimeSeconds: 15,
  avgItemsPerOrder: 5,
  avgLiftingIndex: 1.2,
  breakMinutesPerHour: 5,
  pickingPolicy: 'sshape',
}

export default function ThroughputPage() {
  const [input, setInput] = useState<ThroughputInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateThroughput> | null>(null)

  const updateInput = (field: keyof ThroughputInput, value: number | string) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateThroughput(input)
    setResult(res)
    toast.success(`Verimlilik hesaplandi - ${res.totalOrdersPerHour} siparis/saat`)
  }

  const handleReset = () => {
    setInput(initialInput)
    setResult(null)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Verimlilik Hesaplayicisi</h2>
            <p className="text-muted-foreground">
              Depo konfigurasyonu ve ergonomik kisitlamalarla kapasite tahmini
            </p>
          </div>
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Sifirla
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left - Inputs */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Depo Boyutlari</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Genislik (m)</Label>
                  <Input type="number" min="1" value={input.warehouseWidth}
                    onChange={(e) => updateInput('warehouseWidth', Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Uzunluk (m)</Label>
                  <Input type="number" min="1" value={input.warehouseLength}
                    onChange={(e) => updateInput('warehouseLength', Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Koridor Sayisi</Label>
                  <Input type="number" min="1" value={input.aisleCount}
                    onChange={(e) => updateInput('aisleCount', Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Koridor Uzunlugu (m)</Label>
                  <Input type="number" min="1" value={input.aisleLength}
                    onChange={(e) => updateInput('aisleLength', Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Koridor Genisligi (m)</Label>
                  <Input type="number" min="0.5" step="0.1" value={input.aisleWidth}
                    onChange={(e) => updateInput('aisleWidth', Number(e.target.value))} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Isgucu</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Calisan Sayisi</Label>
                  <Input type="number" min="1" value={input.workerCount}
                    onChange={(e) => updateInput('workerCount', Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Ort. Yurume Hizi (m/s)</Label>
                  <Input type="number" min="0.1" step="0.1" value={input.avgWalkingSpeed}
                    onChange={(e) => updateInput('avgWalkingSpeed', Number(e.target.value))} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Toplama Parametreleri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Ort. Toplama Suresi (sn/urun)</Label>
                    <Input type="number" min="1" value={input.avgPickTimeSeconds}
                      onChange={(e) => updateInput('avgPickTimeSeconds', Number(e.target.value))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Ort. Urun/Siparis</Label>
                    <Input type="number" min="1" value={input.avgItemsPerOrder}
                      onChange={(e) => updateInput('avgItemsPerOrder', Number(e.target.value))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Toplama Politikasi</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['sshape', 'return', 'midpoint', 'optimal'] as const).map((policy) => (
                      <button
                        key={policy}
                        onClick={() => updateInput('pickingPolicy', policy)}
                        className={`rounded-lg border-2 p-3 text-left transition-all ${
                          input.pickingPolicy === policy
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:bg-muted/50'
                        }`}
                      >
                        <div className="font-medium text-sm">{POLICY_LABELS[policy]}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ergonomik Kisitlamalar</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Ort. NIOSH LI</Label>
                  <Input type="number" min="0" step="0.1" value={input.avgLiftingIndex}
                    onChange={(e) => updateInput('avgLiftingIndex', Number(e.target.value))} />
                  <p className="text-xs text-muted-foreground">LI&gt;1 toplama suresini arttirir</p>
                </div>
                <div className="space-y-2">
                  <Label>Mola (dk/saat)</Label>
                  <Input type="number" min="0" max="30" value={input.breakMinutesPerHour}
                    onChange={(e) => updateInput('breakMinutesPerHour', Number(e.target.value))} />
                  <p className="text-xs text-muted-foreground">Kumulatif yuk nedeniyle ergonomik mola</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right - Results */}
          <div className="space-y-6">
            <Button className="w-full" size="lg" onClick={handleCalculate}>
              <Calculator className="mr-2 h-5 w-5" />
              Hesapla
            </Button>

            {result && (
              <>
                {/* KPI Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Timer className="h-5 w-5 mx-auto mb-2 text-primary" />
                      <div className="text-3xl font-bold text-primary">{result.totalOrdersPerHour}</div>
                      <p className="text-xs text-muted-foreground">Siparis/Saat (Toplam)</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Package className="h-5 w-5 mx-auto mb-2 text-blue-600" />
                      <div className="text-3xl font-bold text-blue-600">{result.totalOrdersPerDay}</div>
                      <p className="text-xs text-muted-foreground">Siparis/Gun (8 saat)</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Footprints className="h-5 w-5 mx-auto mb-2 text-orange-600" />
                      <div className="text-3xl font-bold text-orange-600">{result.ordersPerHourPerWorker}</div>
                      <p className="text-xs text-muted-foreground">Siparis/Saat/Calisan</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <AlertTriangle className="h-5 w-5 mx-auto mb-2 text-red-600" />
                      <div className="text-3xl font-bold text-red-600">%{result.ergoCapacityLossPercent}</div>
                      <p className="text-xs text-muted-foreground">Ergonomik Kapasite Kaybi</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Time Breakdown Pie */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Sure Dagilimi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Plot
                      data={[{
                        type: 'pie',
                        values: [result.walkingPercent, result.pickingPercent, result.restPercent],
                        labels: ['Yurume', 'Toplama', 'Mola'],
                        marker: { colors: ['#3b82f6', '#22c55e', '#f97316'] },
                        hole: 0.4,
                        textinfo: 'label+percent',
                      }]}
                      layout={{
                        height: 250,
                        margin: { t: 10, b: 10, l: 10, r: 10 },
                        paper_bgcolor: 'transparent',
                        font: { family: 'inherit', size: 12 },
                        showlegend: false,
                      }}
                      config={{ displayModeBar: false, responsive: true }}
                    />
                  </CardContent>
                </Card>

                {/* Time details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Siparis Basina Sureler</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Yurume suresi</span>
                      <span className="font-medium">{result.avgWalkingTimePerOrder} sn</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Toplama suresi</span>
                      <span className="font-medium">{result.avgPickingTimePerOrder} sn</span>
                    </div>
                    <div className="flex justify-between text-sm border-t pt-2 font-semibold">
                      <span>Toplam cevrim suresi</span>
                      <span>{result.avgTotalTimePerOrder} sn</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Efektif calisma/saat</span>
                      <span>{result.effectiveMinutesPerHour} dk</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Bottleneck */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Darbogaz Analizi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800 mb-3">
                      Darbogaz
                    </Badge>
                    <p className="text-sm">{result.bottleneck}</p>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Oneriler</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {result.recommendations.map((rec, i) => (
                        <div key={i} className="flex gap-2 text-sm">
                          <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
