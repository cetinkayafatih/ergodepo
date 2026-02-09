'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ReferenceCard } from '@/components/ui/reference-card'
import { AdjustmentCheckbox } from '@/components/ui/adjustment-checkbox'
import { RISK_LEVELS, type RiskLevel } from '@/types/database'
import {
  calculateOCRA,
  type OCRAInput,
  SHOULDER_SCORES,
  ELBOW_SCORES,
  WRIST_SCORES,
  HAND_GRIP_SCORES,
} from '@/lib/ergonomics/ocra-calculator'
import { Calculator, RotateCcw, Save } from 'lucide-react'
import { toast } from 'sonner'
import { GaugeChart, GAUGE_CONFIGS } from '@/components/ergonomics/gauge-chart'
import { StatisticalAnalysisPanel, type AnalysisParamDef } from '@/components/statistics/statistical-analysis-panel'

// ScoreSelector component for posture selection
interface ScoreSelectorProps {
  label: string
  options: Array<{ score: number; label: string; description: string }>
  value: number
  onChange: (score: number) => void
}

function ScoreSelector({ label, options, value, onChange }: ScoreSelectorProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="grid gap-2">
        {options.map((option) => (
          <button
            key={option.score}
            type="button"
            onClick={() => onChange(option.score)}
            className={`flex flex-col items-start gap-1 rounded-lg border-2 p-3 text-left transition-all ${
              value === option.score
                ? 'border-primary bg-primary/5 ring-2 ring-primary'
                : 'border-border hover:bg-muted/50'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-medium text-sm">{option.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  value === option.score
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {option.score}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{option.description}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const initialInput: OCRAInput = {
  taskDurationMinutes: 480,
  shiftDurationMinutes: 480,
  hoursWithoutRecovery: 2,
  actionsPerMinute: 30,
  dynamicActions: true,
  averageForceScore: 2,
  shoulderScore: 0,
  elbowScore: 0,
  wristScore: 0,
  handGripScore: 0,
  vibration: false,
  compression: false,
  coldTemperature: false,
  gloves: false,
  slipperyGrip: false,
  suddenMovements: false,
  rhythmDetermined: false,
}

export default function OCRAPage() {
  const [input, setInput] = useState<OCRAInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateOCRA> | null>(null)

  const updateInput = (field: keyof OCRAInput, value: number | boolean) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateOCRA(input)
    setResult(res)
    toast.success(`OCRA hesaplandi - Skor: ${res.checklistScore}`)
  }

  const handleReset = () => {
    setInput(initialInput)
    setResult(null)
  }

  const handleSave = () => {
    if (!result) return
    toast.success('Degerlendirme kaydedildi')
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">OCRA Checklist</h2>
            <p className="text-muted-foreground">
              Tekrarli ust ekstremite hareketleri risk degerlendirmesi
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Sifirla
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column - Input Sections */}
          <div className="space-y-6">
            {/* Task Duration Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Gorev Suresi</CardTitle>
                <CardDescription>Is ve vardiya surelerini giriniz</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="taskDuration">Gorev Suresi (dakika)</Label>
                  <Input
                    id="taskDuration"
                    type="number"
                    min="0"
                    step="1"
                    value={input.taskDurationMinutes}
                    onChange={(e) => updateInput('taskDurationMinutes', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">Tekrarli hareketin surdugu sure</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shiftDuration">Vardiya Suresi (dakika)</Label>
                  <Input
                    id="shiftDuration"
                    type="number"
                    min="0"
                    step="1"
                    value={input.shiftDurationMinutes}
                    onChange={(e) => updateInput('shiftDurationMinutes', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">Toplam calisma suresi</p>
                </div>
              </CardContent>
            </Card>

            {/* Recovery Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Dinlenme</CardTitle>
                <CardDescription>Toparlanma suresi degerlendirmesi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="hoursWithoutRecovery">Yetersiz Toparlanma Suresi (saat)</Label>
                  <Input
                    id="hoursWithoutRecovery"
                    type="number"
                    min="0"
                    max="8"
                    step="0.5"
                    value={input.hoursWithoutRecovery}
                    onChange={(e) => updateInput('hoursWithoutRecovery', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">
                    8 saatlik vardiyada yeterli toparlanma olmadan gecen sure (0-8 saat)
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Frequency Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Frekans</CardTitle>
                <CardDescription>Hareket sikligini degerlendirin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="actionsPerMinute">Dakikada Hareket Sayisi</Label>
                  <Input
                    id="actionsPerMinute"
                    type="number"
                    min="0"
                    step="0.1"
                    value={input.actionsPerMinute}
                    onChange={(e) => updateInput('actionsPerMinute', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Degerlendirilen kol icin dakikada tekrar edilen hareket sayisi
                  </p>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.dynamicActions}
                    onChange={(e) => updateInput('dynamicActions', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <div className="text-sm">
                    <div className="font-medium">Dinamik Hareketler</div>
                    <div className="text-xs text-muted-foreground">
                      Tekrarli hareketler var (statik tutma yerine)
                    </div>
                  </div>
                </label>
              </CardContent>
            </Card>

            {/* Force Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kuvvet</CardTitle>
                <CardDescription>Uygulanan kuvveti degerlendirin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="averageForceScore">Ortalama Kuvvet Skoru (Borg CR-10)</Label>
                  <Input
                    id="averageForceScore"
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={input.averageForceScore}
                    onChange={(e) => updateInput('averageForceScore', parseFloat(e.target.value) || 0)}
                  />
                  <div className="rounded-md bg-muted p-3 text-xs space-y-1">
                    <div className="font-medium mb-2">Borg CR-10 Olcegi:</div>
                    <div>0 = Kuvvet yok</div>
                    <div>0.5-2 = Cok hafif</div>
                    <div>3 = Orta</div>
                    <div>4-5 = Biraz guclu</div>
                    <div>6-7 = Guclu</div>
                    <div>8-10 = Cok guclu</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Posture Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Postuur</CardTitle>
                <CardDescription>Eklem pozisyonlarini degerlendirin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ScoreSelector
                  label="Omuz Pozisyonu"
                  options={SHOULDER_SCORES}
                  value={input.shoulderScore}
                  onChange={(score) => updateInput('shoulderScore', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Dirsek Pozisyonu"
                  options={ELBOW_SCORES}
                  value={input.elbowScore}
                  onChange={(score) => updateInput('elbowScore', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Bilek Pozisyonu"
                  options={WRIST_SCORES}
                  value={input.wristScore}
                  onChange={(score) => updateInput('wristScore', score)}
                />
                <Separator />
                <ScoreSelector
                  label="El Kavrama Tipi"
                  options={HAND_GRIP_SCORES}
                  value={input.handGripScore}
                  onChange={(score) => updateInput('handGripScore', score)}
                />
              </CardContent>
            </Card>

            {/* Additional Factors Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ek Faktorler</CardTitle>
                <CardDescription>Olumsuz calisma kosullarini isaretleyin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <AdjustmentCheckbox
                  label="Titresim"
                  description="El-kol titresim maruziyeti var"
                  checked={input.vibration}
                  onChange={(checked) => updateInput('vibration', checked)}
                  modifier="+2"
                />
                <AdjustmentCheckbox
                  label="Baski/Sikisma"
                  description="Lokalize baski veya sikisma var"
                  checked={input.compression}
                  onChange={(checked) => updateInput('compression', checked)}
                  modifier="+2"
                />
                <AdjustmentCheckbox
                  label="Soguk Ortam"
                  description="Soguk sicaklik maruziyeti var"
                  checked={input.coldTemperature}
                  onChange={(checked) => updateInput('coldTemperature', checked)}
                  modifier="+2"
                />
                <AdjustmentCheckbox
                  label="Eldiven Kullanimi"
                  description="Eldiven beceriyi azaltiyor"
                  checked={input.gloves}
                  onChange={(checked) => updateInput('gloves', checked)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Kaygan Tutucu"
                  description="Islak veya kaygan yuzey"
                  checked={input.slipperyGrip}
                  onChange={(checked) => updateInput('slipperyGrip', checked)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Ani Hareketler"
                  description="Ani veya sarsinti hareketler var"
                  checked={input.suddenMovements}
                  onChange={(checked) => updateInput('suddenMovements', checked)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Makine Ritimleri"
                  description="Calisma ritimleri makine tarafindan belirleniyor"
                  checked={input.rhythmDetermined}
                  onChange={(checked) => updateInput('rhythmDetermined', checked)}
                  modifier="+1"
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Results */}
          <div className="space-y-6">
            <Button className="w-full" size="lg" onClick={handleCalculate}>
              <Calculator className="mr-2 h-5 w-5" />
              Hesapla
            </Button>

            {result && (
              <Card className="border-2" style={{ borderColor: result.riskColor }}>
                <CardHeader>
                  <CardTitle className="text-lg">OCRA Checklist Sonuclari</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Score Display */}
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">OCRA Checklist Skoru</div>
                    <div
                      className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold text-white"
                      style={{ backgroundColor: result.riskColor }}
                    >
                      {result.checklistScore.toFixed(1)}
                    </div>
                    <div className="mt-3">
                      <Badge
                        className="text-sm"
                        style={{
                          backgroundColor: `${result.riskColor}15`,
                          color: result.riskColor,
                          borderColor: result.riskColor,
                        }}
                      >
                        {result.riskLevel}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <GaugeChart
                      value={result.checklistScore}
                      maxValue={GAUGE_CONFIGS.OCRA.maxValue}
                      title="OCRA Checklist Skoru"
                      ranges={GAUGE_CONFIGS.OCRA.ranges}
                    />
                  </div>

                  <Separator />

                  {/* Risk Description */}
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="text-sm font-medium mb-1">Degerlendirme</div>
                    <p className="text-sm text-muted-foreground">{result.riskDescription}</p>
                  </div>

                  <Separator />

                  {/* Multiplier Breakdown */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Carpan Degerleri</div>
                    <div className="space-y-2">
                      <div className="rounded-md border p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Toparlanma (Recovery)</span>
                          <span className="font-bold">{result.recoveryMultiplier.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="rounded-md border p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Frekans (Frequency)</span>
                          <span className="font-bold">{result.frequencyMultiplier.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="rounded-md border p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Kuvvet (Force)</span>
                          <span className="font-bold">{result.forceMultiplier.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="rounded-md border p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Postuur (Posture)</span>
                          <span className="font-bold">{result.postureMultiplier.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="rounded-md border p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Ek Faktorler (Additional)</span>
                          <span className="font-bold">{result.additionalMultiplier.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="rounded-md border border-primary/50 bg-primary/5 p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Sure Carpani (Duration)</span>
                          <span className="font-bold text-primary">{result.durationMultiplier.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-md bg-muted/50 p-3 mt-3">
                      <div className="text-xs font-mono">
                        <div className="font-semibold mb-1">Formul:</div>
                        <div>Skor = (Recovery + Frequency + Force + Posture + Additional) × Duration</div>
                        <div className="mt-2 text-muted-foreground">
                          = ({result.recoveryMultiplier.toFixed(1)} + {result.frequencyMultiplier.toFixed(1)} +{' '}
                          {result.forceMultiplier.toFixed(1)} + {result.postureMultiplier.toFixed(1)} +{' '}
                          {result.additionalMultiplier.toFixed(1)}) × {result.durationMultiplier.toFixed(2)}
                        </div>
                        <div className="font-bold mt-1">
                          = {result.checklistScore.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <Button className="w-full" variant="outline" onClick={handleSave}>
                    <Save className="mr-2 h-4 w-4" />
                    Kaydet
                  </Button>
                </CardContent>
              </Card>
            )}

            {result && (
              <StatisticalAnalysisPanel
                params={[
                  { name: 'Gorev Suresi', baseValue: input.taskDurationMinutes, min: 10, max: 480 },
                  { name: 'Vardiya Suresi', baseValue: input.shiftDurationMinutes, min: 60, max: 720 },
                  { name: 'Iyilesmesiz Saat', baseValue: input.hoursWithoutRecovery, min: 0, max: 8 },
                  { name: 'Eylem/Dakika', baseValue: input.actionsPerMinute, min: 0, max: 60 },
                  { name: 'Kuvvet Skoru', baseValue: input.averageForceScore, min: 0, max: 10 },
                  { name: 'Omuz', baseValue: input.shoulderScore, min: 0, max: 24 },
                  { name: 'Dirsek', baseValue: input.elbowScore, min: 0, max: 8 },
                  { name: 'Bilek', baseValue: input.wristScore, min: 0, max: 8 },
                  { name: 'Kavrama', baseValue: input.handGripScore, min: 0, max: 8 },
                ]}
                calculateFn={(values) => {
                  const r = calculateOCRA({
                    ...input,
                    taskDurationMinutes: values[0],
                    shiftDurationMinutes: values[1],
                    hoursWithoutRecovery: values[2],
                    actionsPerMinute: values[3],
                    averageForceScore: values[4],
                    shoulderScore: values[5],
                    elbowScore: values[6],
                    wristScore: values[7],
                    handGripScore: values[8],
                  })
                  return r.checklistScore
                }}
                riskThresholds={[
                  { label: 'Optimal', maxValue: 7.5 },
                  { label: 'Kabul Edilebilir', maxValue: 11 },
                  { label: 'Sinirda', maxValue: 14 },
                  { label: 'Yuksek', maxValue: 22.5 },
                ]}
              />
            )}
          </div>
        </div>

        {/* Reference Card */}
        <ReferenceCard
          references={[
            {
              authors: 'Occhipinti, E.',
              year: 1998,
              title:
                'OCRA: a concise index for the assessment of exposure to repetitive movements of the upper limbs',
              journal: 'Ergonomics',
              volume: '41(9)',
              pages: '1290-1311',
            },
          ]}
        />
      </div>
    </AppLayout>
  )
}
