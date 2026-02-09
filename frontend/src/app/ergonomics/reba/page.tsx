'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { AdjustmentCheckbox } from '@/components/ui/adjustment-checkbox'
import { ReferenceCard } from '@/components/ui/reference-card'
import { RISK_LEVELS, type RiskLevel } from '@/types/database'
import {
  calculateREBA,
  type REBAInput,
  TRUNK_POSITIONS,
  NECK_POSITIONS,
  LEG_POSITIONS,
  UPPER_ARM_POSITIONS,
  FOREARM_POSITIONS,
  WRIST_POSITIONS,
  LOAD_FORCE_OPTIONS,
  COUPLING_OPTIONS,
} from '@/lib/ergonomics/reba-calculator'
import { GaugeChart, GAUGE_CONFIGS } from '@/components/ergonomics/gauge-chart'
import { StatisticalAnalysisPanel, type AnalysisParamDef } from '@/components/statistics/statistical-analysis-panel'
import { RotateCcw, Save, Calculator } from 'lucide-react'
import { toast } from 'sonner'

interface ScoreOption {
  score: number
  label: string
  description: string
}

function ScoreSelector({
  title,
  options,
  value,
  onChange,
}: {
  title: string
  options: ScoreOption[]
  value: number
  onChange: (score: number) => void
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{title}</label>
      <div className="grid gap-2">
        {options.map((opt) => (
          <button
            key={opt.score}
            onClick={() => onChange(opt.score)}
            className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
              value === opt.score
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'hover:bg-muted/50'
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                value === opt.score
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {opt.score}
            </div>
            <div>
              <div className="font-medium text-sm">{opt.label}</div>
              <div className="text-xs text-muted-foreground">{opt.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

const initialInput: REBAInput = {
  trunkScore: 1,
  neckScore: 1,
  legScore: 1,
  upperArmScore: 1,
  forearmScore: 1,
  wristScore: 1,
  loadForce: 0,
  coupling: 0,
  trunkTwist: false,
  trunkSideBend: false,
  neckTwist: false,
  neckSideBend: false,
  shoulderRaised: false,
  upperArmAbducted: false,
  armSupported: false,
  wristBentTwisted: false,
  activityStatic: false,
  activityRepetitive: false,
  activityRapidChange: false,
}

export default function REBAPage() {
  const [input, setInput] = useState<REBAInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateREBA> | null>(null)

  const updateInput = (field: keyof REBAInput, value: number | boolean) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateREBA(input)
    setResult(res)
    toast.success(`REBA skoru hesaplandi: ${res.finalScore}`)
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
            <h2 className="text-2xl font-bold tracking-tight">REBA Degerlendirme</h2>
            <p className="text-muted-foreground">
              Rapid Entire Body Assessment - Tum vucut postuur analizi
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
          {/* Group A */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Grup A</CardTitle>
              <CardDescription>Govde, Boyun, Bacaklar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ScoreSelector
                title="Govde Pozisyonu"
                options={TRUNK_POSITIONS}
                value={input.trunkScore}
                onChange={(v) => updateInput('trunkScore', v)}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Duzeltmeler</label>
                <div className="space-y-2">
                  <AdjustmentCheckbox
                    label="Bukme (Twist)"
                    description="Govde yana dogru burulmus"
                    checked={input.trunkTwist}
                    onChange={(v) => updateInput('trunkTwist', v)}
                    modifier="+1"
                  />
                  <AdjustmentCheckbox
                    label="Yana Egilme (Side Bend)"
                    description="Govde yana egilmis"
                    checked={input.trunkSideBend}
                    onChange={(v) => updateInput('trunkSideBend', v)}
                    modifier="+1"
                  />
                </div>
              </div>

              <Separator />

              <ScoreSelector
                title="Boyun Pozisyonu"
                options={NECK_POSITIONS}
                value={input.neckScore}
                onChange={(v) => updateInput('neckScore', v)}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Duzeltmeler</label>
                <div className="space-y-2">
                  <AdjustmentCheckbox
                    label="Bukme (Twist)"
                    description="Boyun yana burulmus"
                    checked={input.neckTwist}
                    onChange={(v) => updateInput('neckTwist', v)}
                    modifier="+1"
                  />
                  <AdjustmentCheckbox
                    label="Yana Egilme (Side Bend)"
                    description="Boyun yana egilmis"
                    checked={input.neckSideBend}
                    onChange={(v) => updateInput('neckSideBend', v)}
                    modifier="+1"
                  />
                </div>
              </div>

              <Separator />

              <ScoreSelector
                title="Bacak Pozisyonu"
                options={LEG_POSITIONS}
                value={input.legScore}
                onChange={(v) => updateInput('legScore', v)}
              />

              <Separator />

              <ScoreSelector
                title="Yuk / Kuvvet"
                options={LOAD_FORCE_OPTIONS}
                value={input.loadForce}
                onChange={(v) => updateInput('loadForce', v)}
              />
            </CardContent>
          </Card>

          {/* Group B */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Grup B</CardTitle>
              <CardDescription>Ust Kol, Onkol, Bilek</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ScoreSelector
                title="Ust Kol Pozisyonu"
                options={UPPER_ARM_POSITIONS}
                value={input.upperArmScore}
                onChange={(v) => updateInput('upperArmScore', v)}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Duzeltmeler</label>
                <div className="space-y-2">
                  <AdjustmentCheckbox
                    label="Omuz Kalkmis (Raised)"
                    description="Omuz yukari kaldirilmis"
                    checked={input.shoulderRaised}
                    onChange={(v) => updateInput('shoulderRaised', v)}
                    modifier="+1"
                  />
                  <AdjustmentCheckbox
                    label="Kol Acilmis (Abducted)"
                    description="Kol govdeden uzaklastirilmis"
                    checked={input.upperArmAbducted}
                    onChange={(v) => updateInput('upperArmAbducted', v)}
                    modifier="+1"
                  />
                  <AdjustmentCheckbox
                    label="Kol Destekli (Supported)"
                    description="Kol yaslanmis veya desteklenmis"
                    checked={input.armSupported}
                    onChange={(v) => updateInput('armSupported', v)}
                    modifier="-1"
                  />
                </div>
              </div>

              <Separator />

              <ScoreSelector
                title="Onkol Pozisyonu"
                options={FOREARM_POSITIONS}
                value={input.forearmScore}
                onChange={(v) => updateInput('forearmScore', v)}
              />

              <Separator />

              <ScoreSelector
                title="Bilek Pozisyonu"
                options={WRIST_POSITIONS}
                value={input.wristScore}
                onChange={(v) => updateInput('wristScore', v)}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Duzeltmeler</label>
                <div className="space-y-2">
                  <AdjustmentCheckbox
                    label="Bilek Buruk/Bukuk"
                    description="Bilek burulmus veya asiri bukuk"
                    checked={input.wristBentTwisted}
                    onChange={(v) => updateInput('wristBentTwisted', v)}
                    modifier="+1"
                  />
                </div>
              </div>

              <Separator />

              <ScoreSelector
                title="Kavrama Kalitesi"
                options={COUPLING_OPTIONS}
                value={input.coupling}
                onChange={(v) => updateInput('coupling', v)}
              />
            </CardContent>
          </Card>

          {/* Activity & Results */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Aktivite</CardTitle>
                <CardDescription>Ek aktivite skorlari</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <AdjustmentCheckbox
                    label="Statik Postuur"
                    description="1 dakikadan uzun statik pozisyon"
                    checked={input.activityStatic}
                    onChange={(v) => updateInput('activityStatic', v)}
                    modifier="+1"
                  />
                  <AdjustmentCheckbox
                    label="Tekrarli Hareket"
                    description="Dakikada 4+ tekrar eden hareket"
                    checked={input.activityRepetitive}
                    onChange={(v) => updateInput('activityRepetitive', v)}
                    modifier="+1"
                  />
                  <AdjustmentCheckbox
                    label="Hizli/Buyuk Degisim"
                    description="Ani ve buyuk postuur degisiklikleri"
                    checked={input.activityRapidChange}
                    onChange={(v) => updateInput('activityRapidChange', v)}
                    modifier="+1"
                  />
                </div>
              </CardContent>
            </Card>

            <Button className="w-full" size="lg" onClick={handleCalculate}>
              <Calculator className="mr-2 h-5 w-5" />
              Hesapla
            </Button>

            {result && (
              <Card className="border-2" style={{ borderColor: RISK_LEVELS[result.riskLevelKey as RiskLevel]?.color }}>
                <CardHeader>
                  <CardTitle className="text-lg">Sonuc</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div
                      className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white"
                      style={{ backgroundColor: RISK_LEVELS[result.riskLevelKey as RiskLevel]?.color }}
                    >
                      {result.finalScore}
                    </div>
                    <div className="mt-2">
                      <Badge
                        className={RISK_LEVELS[result.riskLevelKey as RiskLevel]?.bgColor}
                        variant="secondary"
                      >
                        {result.riskLevel}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <GaugeChart
                      value={result.finalScore}
                      maxValue={GAUGE_CONFIGS.REBA.maxValue}
                      title="REBA Skoru"
                      ranges={GAUGE_CONFIGS.REBA.ranges}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Govde:</span>
                      <span className="font-medium">
                        {input.trunkScore}
                        {result.adjustedTrunkScore !== input.trunkScore && (
                          <span className="text-primary"> → {result.adjustedTrunkScore}</span>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Boyun:</span>
                      <span className="font-medium">
                        {input.neckScore}
                        {result.adjustedNeckScore !== input.neckScore && (
                          <span className="text-primary"> → {result.adjustedNeckScore}</span>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ust Kol:</span>
                      <span className="font-medium">
                        {input.upperArmScore}
                        {result.adjustedUpperArmScore !== input.upperArmScore && (
                          <span className="text-primary"> → {result.adjustedUpperArmScore}</span>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Bilek:</span>
                      <span className="font-medium">
                        {input.wristScore}
                        {result.adjustedWristScore !== input.wristScore && (
                          <span className="text-primary"> → {result.adjustedWristScore}</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div>
                      <div className="text-muted-foreground">Skor A</div>
                      <div className="text-lg font-bold">{result.scoreA}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Skor B</div>
                      <div className="text-lg font-bold">{result.scoreB}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Skor C</div>
                      <div className="text-lg font-bold">{result.scoreC}</div>
                    </div>
                  </div>

                  <Separator />

                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">Aktivite Skoru</div>
                    <div className="text-2xl font-bold">{result.activityScore}</div>
                  </div>

                  <Separator />

                  <div>
                    <div className="text-sm font-medium">Aksiyon</div>
                    <p className="text-sm text-muted-foreground">{result.actionRequired}</p>
                  </div>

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
                  { name: 'Govde', baseValue: input.trunkScore, min: 1, max: 5 },
                  { name: 'Boyun', baseValue: input.neckScore, min: 1, max: 3 },
                  { name: 'Bacak', baseValue: input.legScore, min: 1, max: 4 },
                  { name: 'Ust Kol', baseValue: input.upperArmScore, min: 1, max: 6 },
                  { name: 'Onkol', baseValue: input.forearmScore, min: 1, max: 2 },
                  { name: 'Bilek', baseValue: input.wristScore, min: 1, max: 3 },
                  { name: 'Yuk/Kuvvet', baseValue: input.loadForce, min: 0, max: 3 },
                  { name: 'Kavrama', baseValue: input.coupling, min: 0, max: 3 },
                ] as AnalysisParamDef[]}
                calculateFn={(values: number[]) => {
                  const r = calculateREBA({
                    ...input,
                    trunkScore: Math.round(values[0]),
                    neckScore: Math.round(values[1]),
                    legScore: Math.round(values[2]),
                    upperArmScore: Math.round(values[3]),
                    forearmScore: Math.round(values[4]),
                    wristScore: Math.round(values[5]),
                    loadForce: Math.round(values[6]),
                    coupling: Math.round(values[7]),
                  })
                  return r.finalScore
                }}
                riskThresholds={[
                  { label: 'Ihmal Edilebilir (1)', maxValue: 1 },
                  { label: 'Dusuk (2-3)', maxValue: 3 },
                  { label: 'Orta (4-7)', maxValue: 7 },
                  { label: 'Yuksek (8-10)', maxValue: 10 },
                  { label: 'Cok Yuksek (11+)', maxValue: 15 },
                ]}
              />
            )}

            <ReferenceCard
              references={[
                {
                  authors: 'Hignett, S. & McAtamney, L.',
                  year: 2000,
                  title: 'Rapid Entire Body Assessment (REBA)',
                  journal: 'Applied Ergonomics',
                  volume: '31(2)',
                  pages: '201-205',
                },
              ]}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
