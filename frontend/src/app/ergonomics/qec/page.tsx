'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ReferenceCard } from '@/components/ui/reference-card'
import {
  calculateQEC,
  type QECObserverInput,
  type QECWorkerInput,
  BACK_POSTURE_OPTIONS,
  BACK_MOVEMENT_OPTIONS,
  SHOULDER_POSTURE_OPTIONS,
  SHOULDER_MOVEMENT_OPTIONS,
  WRIST_POSTURE_OPTIONS,
  WRIST_MOVEMENT_OPTIONS,
  NECK_POSTURE_OPTIONS,
  WEIGHT_OPTIONS,
  TASK_DURATION_OPTIONS,
  FORCE_OPTIONS,
  VISUAL_DEMAND_OPTIONS,
  EXPOSURE_OPTIONS,
  PACE_OPTIONS,
  STRESS_OPTIONS,
} from '@/lib/ergonomics/qec-calculator'
import { Calculator, RotateCcw, Save, Eye, User } from 'lucide-react'
import { toast } from 'sonner'
import { GaugeChart, GAUGE_CONFIGS } from '@/components/ergonomics/gauge-chart'
import { StatisticalAnalysisPanel, type AnalysisParamDef } from '@/components/statistics/statistical-analysis-panel'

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

function BodyRegionBar({ label, score, maxScore, color }: { label: string; score: number; maxScore: number; color: string }) {
  const percent = Math.round((score / maxScore) * 100)
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-medium">{score}/{maxScore} (%{percent})</span>
      </div>
      <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

const initialObserver: QECObserverInput = {
  backPosture: 1,
  backMovement: 1,
  shoulderArmPosture: 1,
  shoulderArmMovement: 1,
  wristHandPosture: 1,
  wristHandMovement: 1,
  neckPosture: 1,
}

const initialWorker: QECWorkerInput = {
  maxWeightHandled: 1,
  taskDurationPerDay: 1,
  maxForceHand: 1,
  visualDemand: 1,
  driving: 1,
  vibration: 1,
  workPace: 1,
  stressLevel: 1,
}

export default function QECPage() {
  const [observer, setObserver] = useState<QECObserverInput>(initialObserver)
  const [worker, setWorker] = useState<QECWorkerInput>(initialWorker)
  const [result, setResult] = useState<ReturnType<typeof calculateQEC> | null>(null)

  const updateObserver = (field: keyof QECObserverInput, value: number) => {
    setObserver((prev) => ({ ...prev, [field]: value }))
  }

  const updateWorker = (field: keyof QECWorkerInput, value: number) => {
    setWorker((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateQEC(observer, worker)
    setResult(res)
    toast.success(`QEC hesaplandi - Maruziyet: %${res.exposurePercent}`)
  }

  const handleReset = () => {
    setObserver(initialObserver)
    setWorker(initialWorker)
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
            <h2 className="text-2xl font-bold tracking-tight">QEC (Quick Exposure Check)</h2>
            <p className="text-muted-foreground">
              Hizli maruziyet kontrolu - gozlemci ve calisan perspektifi (David et al., 2008)
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Sifirla
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Observer */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-blue-600">Gozlemci Degerlendirmesi</h3>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sirt</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="Sirt Posturu"
                  options={BACK_POSTURE_OPTIONS}
                  value={observer.backPosture}
                  onChange={(score) => updateObserver('backPosture', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Sirt Hareketi"
                  options={BACK_MOVEMENT_OPTIONS}
                  value={observer.backMovement}
                  onChange={(score) => updateObserver('backMovement', score)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Omuz/Kol</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="Omuz/Kol Posturu"
                  options={SHOULDER_POSTURE_OPTIONS}
                  value={observer.shoulderArmPosture}
                  onChange={(score) => updateObserver('shoulderArmPosture', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Omuz/Kol Hareketi"
                  options={SHOULDER_MOVEMENT_OPTIONS}
                  value={observer.shoulderArmMovement}
                  onChange={(score) => updateObserver('shoulderArmMovement', score)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bilek/El</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="Bilek/El Posturu"
                  options={WRIST_POSTURE_OPTIONS}
                  value={observer.wristHandPosture}
                  onChange={(score) => updateObserver('wristHandPosture', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Bilek/El Hareketi"
                  options={WRIST_MOVEMENT_OPTIONS}
                  value={observer.wristHandMovement}
                  onChange={(score) => updateObserver('wristHandMovement', score)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Boyun</CardTitle>
              </CardHeader>
              <CardContent>
                <ScoreSelector
                  label="Boyun Posturu"
                  options={NECK_POSTURE_OPTIONS}
                  value={observer.neckPosture}
                  onChange={(score) => updateObserver('neckPosture', score)}
                />
              </CardContent>
            </Card>
          </div>

          {/* Middle Column - Worker */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <User className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-semibold text-green-600">Calisan Degerlendirmesi</h3>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Yuk ve Sure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="Maksimum Tasidigi Agirlik"
                  options={WEIGHT_OPTIONS}
                  value={worker.maxWeightHandled}
                  onChange={(score) => updateWorker('maxWeightHandled', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Gorev Suresi (Gunde)"
                  options={TASK_DURATION_OPTIONS}
                  value={worker.taskDurationPerDay}
                  onChange={(score) => updateWorker('taskDurationPerDay', score)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kuvvet ve Gorsel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="El ile Uygulanan Maks. Kuvvet"
                  options={FORCE_OPTIONS}
                  value={worker.maxForceHand}
                  onChange={(score) => updateWorker('maxForceHand', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Gorsel Dikkat Ihtiyaci"
                  options={VISUAL_DEMAND_OPTIONS}
                  value={worker.visualDemand}
                  onChange={(score) => updateWorker('visualDemand', score)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cevresel Faktorler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="Arac Kullanma"
                  options={EXPOSURE_OPTIONS}
                  value={worker.driving}
                  onChange={(score) => updateWorker('driving', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Titresim Maruziyeti"
                  options={EXPOSURE_OPTIONS}
                  value={worker.vibration}
                  onChange={(score) => updateWorker('vibration', score)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Psikososyal Faktorler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScoreSelector
                  label="Is Temposu"
                  options={PACE_OPTIONS}
                  value={worker.workPace}
                  onChange={(score) => updateWorker('workPace', score)}
                />
                <Separator />
                <ScoreSelector
                  label="Stres Seviyesi"
                  options={STRESS_OPTIONS}
                  value={worker.stressLevel}
                  onChange={(score) => updateWorker('stressLevel', score)}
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
                  <CardTitle className="text-lg">QEC Sonuclari</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Score Display */}
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">Maruziyet Yuzdesi</div>
                    <div
                      className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold text-white"
                      style={{ backgroundColor: result.riskColor }}
                    >
                      %{result.exposurePercent}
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
                    <div className="text-xs text-muted-foreground mt-2">
                      Toplam Skor: {result.totalScore} / {result.maxPossibleScore}
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <GaugeChart
                      value={result.exposurePercent}
                      maxValue={GAUGE_CONFIGS.QEC.maxValue}
                      title="QEC Maruziyet %"
                      ranges={GAUGE_CONFIGS.QEC.ranges}
                    />
                  </div>

                  <Separator />

                  {/* Risk Description */}
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="text-sm font-medium mb-1">Degerlendirme</div>
                    <p className="text-sm text-muted-foreground">{result.riskDescription}</p>
                  </div>

                  <Separator />

                  {/* Body Region Scores */}
                  <div className="space-y-3">
                    <div className="text-sm font-medium">Vucut Bolgesi Skorlari</div>
                    <BodyRegionBar
                      label="Sirt"
                      score={result.backScore}
                      maxScore={result.backMaxScore}
                      color={result.backScore / result.backMaxScore > 0.7 ? '#ef4444' : result.backScore / result.backMaxScore > 0.5 ? '#f97316' : '#22c55e'}
                    />
                    <BodyRegionBar
                      label="Omuz/Kol"
                      score={result.shoulderArmScore}
                      maxScore={result.shoulderArmMaxScore}
                      color={result.shoulderArmScore / result.shoulderArmMaxScore > 0.7 ? '#ef4444' : result.shoulderArmScore / result.shoulderArmMaxScore > 0.5 ? '#f97316' : '#22c55e'}
                    />
                    <BodyRegionBar
                      label="Bilek/El"
                      score={result.wristHandScore}
                      maxScore={result.wristHandMaxScore}
                      color={result.wristHandScore / result.wristHandMaxScore > 0.7 ? '#ef4444' : result.wristHandScore / result.wristHandMaxScore > 0.5 ? '#f97316' : '#22c55e'}
                    />
                    <BodyRegionBar
                      label="Boyun"
                      score={result.neckScore}
                      maxScore={result.neckMaxScore}
                      color={result.neckScore / result.neckMaxScore > 0.7 ? '#ef4444' : result.neckScore / result.neckMaxScore > 0.5 ? '#f97316' : '#22c55e'}
                    />
                  </div>

                  <Separator />

                  {/* Additional Factors */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Ek Faktorler</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded border p-2">
                        <div className="text-muted-foreground">Arac Kullanma</div>
                        <div className="font-bold">{result.drivingScore}/4</div>
                      </div>
                      <div className="rounded border p-2">
                        <div className="text-muted-foreground">Titresim</div>
                        <div className="font-bold">{result.vibrationScore}/4</div>
                      </div>
                      <div className="rounded border p-2">
                        <div className="text-muted-foreground">Is Temposu</div>
                        <div className="font-bold">{result.workPaceScore}/3</div>
                      </div>
                      <div className="rounded border p-2">
                        <div className="text-muted-foreground">Stres</div>
                        <div className="font-bold">{result.stressScore}/3</div>
                      </div>
                    </div>
                  </div>

                  {/* Risk Scale */}
                  <Separator />
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Risk Olcegi</div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#22c55e' }} />
                        <span>&lt;%40: Kabul Edilebilir</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#eab308' }} />
                        <span>%40-50: Dusuk Maruziyet</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#f97316' }} />
                        <span>%50-70: Yuksek Maruziyet</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#ef4444' }} />
                        <span>&gt;%70: Cok Yuksek Maruziyet</span>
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
                  { name: 'Sirt Posturu', baseValue: observer.backPosture, min: 1, max: 4 },
                  { name: 'Sirt Hareketi', baseValue: observer.backMovement, min: 1, max: 4 },
                  { name: 'Omuz Posturu', baseValue: observer.shoulderArmPosture, min: 1, max: 4 },
                  { name: 'Omuz Hareketi', baseValue: observer.shoulderArmMovement, min: 1, max: 4 },
                  { name: 'Bilek Posturu', baseValue: observer.wristHandPosture, min: 1, max: 4 },
                  { name: 'Bilek Hareketi', baseValue: observer.wristHandMovement, min: 1, max: 4 },
                  { name: 'Boyun Posturu', baseValue: observer.neckPosture, min: 1, max: 4 },
                ]}
                calculateFn={(values) => {
                  const observerFromValues: QECObserverInput = {
                    backPosture: Math.round(values[0]),
                    backMovement: Math.round(values[1]),
                    shoulderArmPosture: Math.round(values[2]),
                    shoulderArmMovement: Math.round(values[3]),
                    wristHandPosture: Math.round(values[4]),
                    wristHandMovement: Math.round(values[5]),
                    neckPosture: Math.round(values[6]),
                  }
                  const r = calculateQEC(observerFromValues, worker)
                  return r.exposurePercent
                }}
                riskThresholds={[
                  { label: 'Kabul Edilebilir', maxValue: 40 },
                  { label: 'Dusuk Maruziyet', maxValue: 50 },
                  { label: 'Yuksek Maruziyet', maxValue: 70 },
                  { label: 'Cok Yuksek', maxValue: 100 },
                ]}
                unit="%"
              />
            )}
          </div>
        </div>

        {/* Reference Card */}
        <ReferenceCard
          references={[
            {
              authors: 'David, G., Woods, V., Li, G. & Buckle, P.',
              year: 2008,
              title:
                'The development of the Quick Exposure Check (QEC) for assessing exposure to risk factors for work-related musculoskeletal disorders',
              journal: 'Applied Ergonomics',
              volume: '39(1)',
              pages: '57-69',
            },
            {
              authors: 'Li, G. & Buckle, P.',
              year: 1999,
              title:
                'Current techniques for assessing physical exposure to work-related musculoskeletal risks',
              journal: 'Ergonomics',
              volume: '42(5)',
              pages: '674-695',
            },
          ]}
        />
      </div>
    </AppLayout>
  )
}
