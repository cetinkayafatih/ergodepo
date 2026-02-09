'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ReferenceCard } from '@/components/ui/reference-card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  calculateSnook,
  type SnookInput,
  type SnookResult,
  type TaskType,
  type Gender,
  TASK_TYPE_LABELS,
} from '@/lib/ergonomics/snook-calculator'
import { RotateCcw, Calculator, ArrowRight, ArrowLeft, Package, ArrowDown } from 'lucide-react'
import { toast } from 'sonner'
import { GaugeChart, GAUGE_CONFIGS } from '@/components/ergonomics/gauge-chart'
import { StatisticalAnalysisPanel, type AnalysisParamDef } from '@/components/statistics/statistical-analysis-panel'

const TASK_ICONS: Record<TaskType, React.ReactNode> = {
  push: <ArrowRight className="h-5 w-5" />,
  pull: <ArrowLeft className="h-5 w-5" />,
  carry: <Package className="h-5 w-5" />,
  lower: <ArrowDown className="h-5 w-5" />,
}

const RISK_COLORS: Record<string, string> = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  very_high: '#ef4444',
}

const RISK_BG: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  very_high: 'bg-red-100 text-red-800',
}

export default function SnookPage() {
  const [taskType, setTaskType] = useState<TaskType>('push')
  const [gender, setGender] = useState<Gender>('male')
  const [percentile, setPercentile] = useState<75 | 90>(75)
  const [result, setResult] = useState<SnookResult | null>(null)

  // Push/Pull fields
  const [initialForce, setInitialForce] = useState(200)
  const [sustainedForce, setSustainedForce] = useState(100)
  const [pushPullDistance, setPushPullDistance] = useState(7.5)
  const [handHeight, setHandHeight] = useState(100)
  const [frequencyPerMinute, setFrequencyPerMinute] = useState(0.2)

  // Carry fields
  const [carryWeight, setCarryWeight] = useState(15)
  const [carryDistance, setCarryDistance] = useState(4)
  const [carryFrequency, setCarryFrequency] = useState(12)
  const [carryHandHeight, setCarryHandHeight] = useState(75)

  // Lower fields
  const [lowerWeight, setLowerWeight] = useState(15)
  const [floorToKnuckle, setFloorToKnuckle] = useState(75)
  const [lowerFrequency, setLowerFrequency] = useState(12)

  const handleCalculate = () => {
    const input: SnookInput = {
      taskType,
      gender,
      populationPercentile: percentile,
    }

    if (taskType === 'push' || taskType === 'pull') {
      input.initialForce = initialForce
      input.sustainedForce = sustainedForce
      input.pushPullDistance = pushPullDistance
      input.handHeight = handHeight
      input.frequencyPerMinute = frequencyPerMinute
    } else if (taskType === 'carry') {
      input.carryWeight = carryWeight
      input.carryDistance = carryDistance
      input.carryFrequency = carryFrequency
      input.carryHandHeight = carryHandHeight
    } else if (taskType === 'lower') {
      input.lowerWeight = lowerWeight
      input.floorToKnuckle = floorToKnuckle
      input.lowerFrequency = lowerFrequency
    }

    const res = calculateSnook(input)
    setResult(res)
    toast.success('Snook degerlendirmesi tamamlandi')
  }

  const handleReset = () => {
    setResult(null)
    setInitialForce(200)
    setSustainedForce(100)
    setPushPullDistance(7.5)
    setHandHeight(100)
    setFrequencyPerMinute(0.2)
    setCarryWeight(15)
    setCarryDistance(4)
    setCarryFrequency(12)
    setCarryHandHeight(75)
    setLowerWeight(15)
    setFloorToKnuckle(75)
    setLowerFrequency(12)
    toast.info('Form sifirlandi')
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Snook Tablolari</h1>
            <p className="text-muted-foreground mt-1">
              Itme, Cekme, Tasima ve Indirme Risk Degerlendirmesi (Liberty Mutual MMH Tables)
            </p>
          </div>
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Sifirla
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Task Type Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Type Cards */}
            <Card>
              <CardHeader>
                <CardTitle>Gorev Tipi Secimi</CardTitle>
                <CardDescription>Degerlendirilecek manuel tasima gorevini secin</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => { setTaskType(type); setResult(null) }}
                      className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${
                        taskType === type
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className={`rounded-full p-2 ${taskType === type ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        {TASK_ICONS[type]}
                      </div>
                      <span className="text-sm font-medium">{TASK_TYPE_LABELS[type]}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Common Parameters */}
            <Card>
              <CardHeader>
                <CardTitle>Genel Parametreler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Cinsiyet</Label>
                    <Select value={gender} onValueChange={(v) => setGender(v as Gender)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Erkek</SelectItem>
                        <SelectItem value="female">Kadin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Nufus Yuzdeligi</Label>
                    <Select value={percentile.toString()} onValueChange={(v) => setPercentile(Number(v) as 75 | 90)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="75">%75 (Onerilen)</SelectItem>
                        <SelectItem value="90">%90 (Koruyucu)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Task-Specific Parameters */}
            <Card>
              <CardHeader>
                <CardTitle>{TASK_TYPE_LABELS[taskType]} Parametreleri</CardTitle>
                <CardDescription>
                  {taskType === 'push' && 'El arabasi itme, kasa itme gibi gorevler icin'}
                  {taskType === 'pull' && 'Palet cekme, arac cekme gibi gorevler icin'}
                  {taskType === 'carry' && 'Urun tasima, kutu tasima gibi gorevler icin'}
                  {taskType === 'lower' && 'Yuk indirme, rafa yerlestirme gibi gorevler icin'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(taskType === 'push' || taskType === 'pull') && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Baslangic Kuvveti (N)</Label>
                      <Input
                        type="number"
                        value={initialForce}
                        onChange={(e) => setInitialForce(Number(e.target.value))}
                        min={0}
                      />
                      <p className="text-xs text-muted-foreground">Harekete baslarken uygulanan kuvvet</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Surekli Kuvvet (N)</Label>
                      <Input
                        type="number"
                        value={sustainedForce}
                        onChange={(e) => setSustainedForce(Number(e.target.value))}
                        min={0}
                      />
                      <p className="text-xs text-muted-foreground">Hareket sirasinda surekli kuvvet</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Mesafe (m)</Label>
                      <Input
                        type="number"
                        value={pushPullDistance}
                        onChange={(e) => setPushPullDistance(Number(e.target.value))}
                        min={0}
                        step={0.5}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>El Yuksekligi (cm)</Label>
                      <Input
                        type="number"
                        value={handHeight}
                        onChange={(e) => setHandHeight(Number(e.target.value))}
                        min={50}
                        max={150}
                      />
                      <p className="text-xs text-muted-foreground">Yerden el tutma noktasina</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Frekans (gorev/dakika)</Label>
                      <Input
                        type="number"
                        value={frequencyPerMinute}
                        onChange={(e) => setFrequencyPerMinute(Number(e.target.value))}
                        min={0}
                        max={15}
                        step={0.1}
                      />
                    </div>
                  </div>
                )}

                {taskType === 'carry' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tasima Agirligi (kg)</Label>
                      <Input
                        type="number"
                        value={carryWeight}
                        onChange={(e) => setCarryWeight(Number(e.target.value))}
                        min={0}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Tasima Mesafesi (m)</Label>
                      <Input
                        type="number"
                        value={carryDistance}
                        onChange={(e) => setCarryDistance(Number(e.target.value))}
                        min={0}
                        step={0.5}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Frekans (tasima/saat)</Label>
                      <Input
                        type="number"
                        value={carryFrequency}
                        onChange={(e) => setCarryFrequency(Number(e.target.value))}
                        min={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>El Yuksekligi (cm)</Label>
                      <Input
                        type="number"
                        value={carryHandHeight}
                        onChange={(e) => setCarryHandHeight(Number(e.target.value))}
                        min={50}
                        max={150}
                      />
                    </div>
                  </div>
                )}

                {taskType === 'lower' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Indirme Agirligi (kg)</Label>
                      <Input
                        type="number"
                        value={lowerWeight}
                        onChange={(e) => setLowerWeight(Number(e.target.value))}
                        min={0}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Indirme Yuksekligi (cm)</Label>
                      <Input
                        type="number"
                        value={floorToKnuckle}
                        onChange={(e) => setFloorToKnuckle(Number(e.target.value))}
                        min={0}
                        max={180}
                      />
                      <p className="text-xs text-muted-foreground">Baslangiç noktasindan bitiş noktasina</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Frekans (indirme/saat)</Label>
                      <Input
                        type="number"
                        value={lowerFrequency}
                        onChange={(e) => setLowerFrequency(Number(e.target.value))}
                        min={1}
                      />
                    </div>
                  </div>
                )}

                <Separator />
                <Button onClick={handleCalculate} className="w-full" size="lg">
                  <Calculator className="mr-2 h-5 w-5" />
                  Hesapla
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Score Display */}
                <Card>
                  <CardHeader className="text-center">
                    <CardTitle>Risk Indeksi (RI)</CardTitle>
                    <CardDescription>{result.taskTypeLabel} Degerlendirmesi</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center space-y-4">
                    <div
                      className="mx-auto flex h-28 w-28 items-center justify-center rounded-full text-white text-3xl font-bold"
                      style={{ backgroundColor: RISK_COLORS[result.riskLevelKey] }}
                    >
                      {result.riskIndex.toFixed(2)}
                    </div>
                    <Badge className={RISK_BG[result.riskLevelKey]} variant="secondary">
                      {result.riskLevel}
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      {result.acceptable
                        ? 'Gorev kabul edilebilir duzeyde'
                        : 'Gorev tasarim limitini asiyor - iyilestirme gerekli'}
                    </div>

                    <div className="flex justify-center">
                      <GaugeChart
                        value={result.riskIndex}
                        maxValue={GAUGE_CONFIGS.Snook.maxValue}
                        title="Risk Indeksi"
                        ranges={GAUGE_CONFIGS.Snook.ranges}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Parameters Table */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Parametre Detaylari</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {result.parameters.map((p, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{p.label}</span>
                          <span className="font-medium">{p.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Oneriler</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.recommendations.map((rec, i) => (
                        <li key={i} className="flex gap-2 text-sm">
                          <span className="text-primary">-</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  <Calculator className="mx-auto h-12 w-12 mb-3 opacity-50" />
                  <p>Parametreleri girip &quot;Hesapla&quot; butonuna basin</p>
                </CardContent>
              </Card>
            )}

            {result && (
              <StatisticalAnalysisPanel
                params={
                  taskType === 'push' || taskType === 'pull'
                    ? [
                        { name: 'Baslangic Kuvveti (N)', baseValue: initialForce, min: 0, max: 500 },
                        { name: 'Surekli Kuvvet (N)', baseValue: sustainedForce, min: 0, max: 400 },
                        { name: 'Mesafe (m)', baseValue: pushPullDistance, min: 0.5, max: 50 },
                        { name: 'El Yuksekligi (cm)', baseValue: handHeight, min: 50, max: 150 },
                        { name: 'Frekans (gorev/dk)', baseValue: frequencyPerMinute, min: 0.01, max: 15 },
                      ]
                    : taskType === 'carry'
                    ? [
                        { name: 'Tasima Agirligi (kg)', baseValue: carryWeight, min: 1, max: 50 },
                        { name: 'Tasima Mesafesi (m)', baseValue: carryDistance, min: 0.5, max: 50 },
                        { name: 'Frekans (tasima/saat)', baseValue: carryFrequency, min: 1, max: 60 },
                        { name: 'El Yuksekligi (cm)', baseValue: carryHandHeight, min: 50, max: 150 },
                      ]
                    : [
                        { name: 'Indirme Agirligi (kg)', baseValue: lowerWeight, min: 1, max: 50 },
                        { name: 'Indirme Yuksekligi (cm)', baseValue: floorToKnuckle, min: 0, max: 180 },
                        { name: 'Frekans (indirme/saat)', baseValue: lowerFrequency, min: 1, max: 60 },
                      ]
                }
                calculateFn={(values) => {
                  const inp: SnookInput = { taskType, gender, populationPercentile: percentile }
                  if (taskType === 'push' || taskType === 'pull') {
                    inp.initialForce = values[0]
                    inp.sustainedForce = values[1]
                    inp.pushPullDistance = values[2]
                    inp.handHeight = values[3]
                    inp.frequencyPerMinute = values[4]
                  } else if (taskType === 'carry') {
                    inp.carryWeight = values[0]
                    inp.carryDistance = values[1]
                    inp.carryFrequency = values[2]
                    inp.carryHandHeight = values[3]
                  } else {
                    inp.lowerWeight = values[0]
                    inp.floorToKnuckle = values[1]
                    inp.lowerFrequency = values[2]
                  }
                  return calculateSnook(inp).riskIndex
                }}
                riskThresholds={[
                  { label: 'Dusuk', maxValue: 0.75 },
                  { label: 'Orta', maxValue: 1.0 },
                  { label: 'Yuksek', maxValue: 1.5 },
                  { label: 'Cok Yuksek', maxValue: 2.0 },
                ]}
              />
            )}

            {/* Reference */}
            <ReferenceCard
              title="Bilimsel Kaynaklar"
              references={[
                'Snook, S.H. & Ciriello, V.M. (1991). The design of manual handling tasks: revised tables. Ergonomics, 34(9), 1197-1213.',
                'Potvin, J.R. et al. (2021). Liberty Mutual MMH Equations. Ergonomics.',
                'ISO 11228-2:2007. Ergonomics - Manual handling - Part 2: Pushing and pulling.',
              ]}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
