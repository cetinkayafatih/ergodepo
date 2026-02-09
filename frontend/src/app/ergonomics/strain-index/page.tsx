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
import {
  calculateStrainIndex,
  type StrainIndexInput,
  INTENSITY_OPTIONS,
  POSTURE_OPTIONS,
  SPEED_OPTIONS,
} from '@/lib/ergonomics/strain-index-calculator'
import { Calculator, RotateCcw, Save } from 'lucide-react'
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

const initialInput: StrainIndexInput = {
  intensityOfExertion: 2,
  durationOfExertionPercent: 30,
  effortsPerMinute: 15,
  handWristPosture: 1,
  speedOfWork: 3,
  durationPerDayHours: 4,
}

export default function StrainIndexPage() {
  const [input, setInput] = useState<StrainIndexInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateStrainIndex> | null>(null)

  const updateInput = (field: keyof StrainIndexInput, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateStrainIndex(input)
    setResult(res)
    toast.success(`Strain Index hesaplandi - SI: ${res.strainIndex}`)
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
            <h2 className="text-2xl font-bold tracking-tight">Strain Index (JSI)</h2>
            <p className="text-muted-foreground">
              Tekrarli el/bilek gorevleri icin risk degerlendirmesi (Moore & Garg, 1995)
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
          {/* Left Column - Input */}
          <div className="space-y-6">
            {/* Intensity of Exertion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Efor Yogunlugu (IE)</CardTitle>
                <CardDescription>Gorev sirasinda algilanan efor seviyesini secin</CardDescription>
              </CardHeader>
              <CardContent>
                <ScoreSelector
                  label="Yogunluk Derecesi"
                  options={INTENSITY_OPTIONS}
                  value={input.intensityOfExertion}
                  onChange={(score) => updateInput('intensityOfExertion', score)}
                />
              </CardContent>
            </Card>

            {/* Duration of Exertion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Efor Suresi (DE)</CardTitle>
                <CardDescription>Bir cevrimde efor harcanan sure yuzdesini girin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="durationPercent">Efor Suresi (%)</Label>
                  <Input
                    id="durationPercent"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={input.durationOfExertionPercent}
                    onChange={(e) => updateInput('durationOfExertionPercent', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Cevrim suresinin yuzde kaci efor gerektiriyor? (0-100%)
                  </p>
                </div>
                <div className="rounded-md bg-muted p-3 text-xs space-y-1">
                  <div className="font-medium mb-2">Rehber:</div>
                  <div>&lt;10% = Cok kisa efor suresi (carpan: 0.5)</div>
                  <div>10-29% = Kisa efor suresi (carpan: 1.0)</div>
                  <div>30-49% = Orta efor suresi (carpan: 1.5)</div>
                  <div>50-79% = Uzun efor suresi (carpan: 2.0)</div>
                  <div>80%+ = Cok uzun efor suresi (carpan: 3.0)</div>
                </div>
              </CardContent>
            </Card>

            {/* Efforts per Minute */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Dakikadaki Efor Sayisi (EM)</CardTitle>
                <CardDescription>Dakikada kac kez efor harcandigini girin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="effortsPerMinute">Efor/Dakika</Label>
                  <Input
                    id="effortsPerMinute"
                    type="number"
                    min="0"
                    step="0.1"
                    value={input.effortsPerMinute}
                    onChange={(e) => updateInput('effortsPerMinute', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Barkod okutma, etiketleme, paketleme gibi tekrar eden hareketler
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Hand/Wrist Posture */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">El/Bilek Posturu (HWP)</CardTitle>
                <CardDescription>El ve bilek pozisyonunu degerlendirin</CardDescription>
              </CardHeader>
              <CardContent>
                <ScoreSelector
                  label="Postur Derecesi"
                  options={POSTURE_OPTIONS}
                  value={input.handWristPosture}
                  onChange={(score) => updateInput('handWristPosture', score)}
                />
              </CardContent>
            </Card>

            {/* Speed of Work */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Is Hizi (SW)</CardTitle>
                <CardDescription>Calisma temposunu degerlendirin</CardDescription>
              </CardHeader>
              <CardContent>
                <ScoreSelector
                  label="Hiz Derecesi"
                  options={SPEED_OPTIONS}
                  value={input.speedOfWork}
                  onChange={(score) => updateInput('speedOfWork', score)}
                />
              </CardContent>
            </Card>

            {/* Duration per Day */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Gunluk Sure (DD)</CardTitle>
                <CardDescription>Bu gorevin gunde kac saat yapildigini girin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="durationPerDay">Gunluk Sure (saat)</Label>
                  <Input
                    id="durationPerDay"
                    type="number"
                    min="0"
                    max="12"
                    step="0.5"
                    value={input.durationPerDayHours}
                    onChange={(e) => updateInput('durationPerDayHours', parseFloat(e.target.value) || 0)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Bu gorev gunluk olarak toplamda ne kadar surer?
                  </p>
                </div>
                <div className="rounded-md bg-muted p-3 text-xs space-y-1">
                  <div className="font-medium mb-2">Rehber:</div>
                  <div>&lt;1 saat: carpan 0.25</div>
                  <div>1-2 saat: carpan 0.50</div>
                  <div>2-4 saat: carpan 0.75</div>
                  <div>4-8 saat: carpan 1.00</div>
                  <div>&gt;8 saat: carpan 1.50</div>
                </div>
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
                  <CardTitle className="text-lg">Strain Index Sonuclari</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Score Display */}
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">Strain Index (SI)</div>
                    <div
                      className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold text-white"
                      style={{ backgroundColor: result.riskColor }}
                    >
                      {result.strainIndex.toFixed(1)}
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
                      value={result.strainIndex}
                      maxValue={GAUGE_CONFIGS.JSI.maxValue}
                      title="Strain Index (SI)"
                      ranges={GAUGE_CONFIGS.JSI.ranges}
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
                      {[
                        { label: 'Efor Yogunlugu (IE)', value: result.intensityMultiplier },
                        { label: 'Efor Suresi (DE)', value: result.durationMultiplier },
                        { label: 'Efor/Dakika (EM)', value: result.effortsMultiplier },
                        { label: 'El/Bilek Posturu (HWP)', value: result.postureMultiplier },
                        { label: 'Is Hizi (SW)', value: result.speedMultiplier },
                        { label: 'Gunluk Sure (DD)', value: result.dayDurationMultiplier },
                      ].map((m) => (
                        <div key={m.label} className="rounded-md border p-3 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{m.label}</span>
                            <span className="font-bold">{m.value.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-md bg-muted/50 p-3 mt-3">
                      <div className="text-xs font-mono">
                        <div className="font-semibold mb-1">Formul:</div>
                        <div>SI = IE x DE x EM x HWP x SW x DD</div>
                        <div className="mt-2 text-muted-foreground">
                          = {result.intensityMultiplier} x {result.durationMultiplier} x{' '}
                          {result.effortsMultiplier} x {result.postureMultiplier} x{' '}
                          {result.speedMultiplier} x {result.dayDurationMultiplier}
                        </div>
                        <div className="font-bold mt-1">= {result.strainIndex.toFixed(2)}</div>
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
                        <span>SI &lt; 3: Dusuk Risk (Guvenli)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#eab308' }} />
                        <span>3 - 5: Belirsiz Bolge</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#f97316' }} />
                        <span>5 - 7: Bazi Risk</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#ef4444' }} />
                        <span>SI &gt; 7: Tehlikeli</span>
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
                  { name: 'Efor Yogunlugu', baseValue: input.intensityOfExertion, min: 1, max: 5 },
                  { name: 'Efor Suresi %', baseValue: input.durationOfExertionPercent, min: 0, max: 100 },
                  { name: 'Efor/Dakika', baseValue: input.effortsPerMinute, min: 0, max: 30 },
                  { name: 'El/Bilek Posturu', baseValue: input.handWristPosture, min: 1, max: 4 },
                  { name: 'Is Hizi', baseValue: input.speedOfWork, min: 1, max: 5 },
                  { name: 'Gunluk Sure (saat)', baseValue: input.durationPerDayHours, min: 0.5, max: 12 },
                ]}
                calculateFn={(values) => {
                  const r = calculateStrainIndex({
                    intensityOfExertion: Math.round(values[0]),
                    durationOfExertionPercent: values[1],
                    effortsPerMinute: values[2],
                    handWristPosture: Math.round(values[3]),
                    speedOfWork: Math.round(values[4]),
                    durationPerDayHours: values[5],
                  })
                  return r.strainIndex
                }}
                riskThresholds={[
                  { label: 'Dusuk', maxValue: 3 },
                  { label: 'Belirsiz', maxValue: 5 },
                  { label: 'Bazi Risk', maxValue: 7 },
                  { label: 'Tehlikeli', maxValue: 14 },
                ]}
              />
            )}
          </div>
        </div>

        {/* Reference Card */}
        <ReferenceCard
          references={[
            {
              authors: 'Moore, J.S. & Garg, A.',
              year: 1995,
              title:
                'The Strain Index: A proposed method to analyze jobs for risk of distal upper extremity disorders',
              journal: 'AIHA Journal',
              volume: '56(5)',
              pages: '443-458',
            },
            {
              authors: 'Garg, A., Moore, J.S. & Kapellusch, J.M.',
              year: 2017,
              title:
                'The Revised Strain Index: an improved upper extremity exposure assessment model',
              journal: 'Ergonomics',
              volume: '60(7)',
              pages: '912-922',
            },
          ]}
        />
      </div>
    </AppLayout>
  )
}
