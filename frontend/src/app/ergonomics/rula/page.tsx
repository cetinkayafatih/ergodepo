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
  calculateRULA,
  type RULAInput,
  RULA_UPPER_ARM_POSITIONS,
  RULA_FOREARM_POSITIONS,
  RULA_WRIST_POSITIONS,
  RULA_WRIST_TWIST,
  RULA_NECK_POSITIONS,
  RULA_TRUNK_POSITIONS,
  RULA_LEG_POSITIONS,
  RULA_MUSCLE_USE,
  RULA_FORCE_LOAD,
} from '@/lib/ergonomics/rula-calculator'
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

const initialInput: RULAInput = {
  upperArmScore: 1,
  forearmScore: 1,
  wristScore: 1,
  wristTwistScore: 1,
  neckScore: 1,
  trunkScore: 1,
  legScore: 1,
  muscleUse: 0,
  forceLoad: 0,
  upperArmShoulderRaised: false,
  upperArmAbducted: false,
  upperArmSupported: false,
  forearmMidlineCrossing: false,
  forearmOutside: false,
  wristDeviation: false,
  neckTwist: false,
  neckSideBend: false,
  trunkTwist: false,
  trunkSideBend: false,
}

export default function RULAPage() {
  const [input, setInput] = useState<RULAInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateRULA> | null>(null)

  const updateInput = (field: keyof RULAInput, value: number | boolean) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateRULA(input)
    setResult(res)
    toast.success(`RULA skoru hesaplandi: ${res.finalScore}`)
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
            <h2 className="text-2xl font-bold tracking-tight">RULA Degerlendirme</h2>
            <p className="text-muted-foreground">
              Rapid Upper Limb Assessment - Ust ekstremite postuur analizi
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
              <CardDescription>Ust Kol, Onkol, Bilek</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ScoreSelector
                title="Ust Kol Pozisyonu"
                options={RULA_UPPER_ARM_POSITIONS}
                value={input.upperArmScore}
                onChange={(v) => updateInput('upperArmScore', v)}
              />
              <div className="space-y-2">
                <AdjustmentCheckbox
                  label="Omuz yukari kaldirilmis"
                  description="Omuz yukseltilmis pozisyonda"
                  checked={input.upperArmShoulderRaised}
                  onChange={(v) => updateInput('upperArmShoulderRaised', v)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Kol abduksiyonda"
                  description="Kol vucuttan acilmis/yana acik"
                  checked={input.upperArmAbducted}
                  onChange={(v) => updateInput('upperArmAbducted', v)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Kol desteklenmis"
                  description="Kol yaslanmis veya desteklenmis"
                  checked={input.upperArmSupported}
                  onChange={(v) => updateInput('upperArmSupported', v)}
                  modifier="-1"
                />
              </div>
              <Separator />
              <ScoreSelector
                title="Onkol Pozisyonu"
                options={RULA_FOREARM_POSITIONS}
                value={input.forearmScore}
                onChange={(v) => updateInput('forearmScore', v)}
              />
              <div className="space-y-2">
                <AdjustmentCheckbox
                  label="Orta hatti gecme"
                  description="Onkol vucut orta hattini gecmis"
                  checked={input.forearmMidlineCrossing}
                  onChange={(v) => updateInput('forearmMidlineCrossing', v)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Vucudun disinda"
                  description="Onkol vucudun disina cikmis"
                  checked={input.forearmOutside}
                  onChange={(v) => updateInput('forearmOutside', v)}
                  modifier="+1"
                />
              </div>
              <Separator />
              <ScoreSelector
                title="Bilek Pozisyonu"
                options={RULA_WRIST_POSITIONS}
                value={input.wristScore}
                onChange={(v) => updateInput('wristScore', v)}
              />
              <div className="space-y-2">
                <AdjustmentCheckbox
                  label="Bilek yana sapmis"
                  description="Radial/ulnar deviasyon"
                  checked={input.wristDeviation}
                  onChange={(v) => updateInput('wristDeviation', v)}
                  modifier="+1"
                />
              </div>
              <Separator />
              <ScoreSelector
                title="Bilek Donme"
                options={RULA_WRIST_TWIST}
                value={input.wristTwistScore}
                onChange={(v) => updateInput('wristTwistScore', v)}
              />
            </CardContent>
          </Card>

          {/* Group B */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Grup B</CardTitle>
              <CardDescription>Boyun, Govde, Bacaklar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ScoreSelector
                title="Boyun Pozisyonu"
                options={RULA_NECK_POSITIONS}
                value={input.neckScore}
                onChange={(v) => updateInput('neckScore', v)}
              />
              <div className="space-y-2">
                <AdjustmentCheckbox
                  label="Boyun donmesi"
                  description="Boyun rotasyon pozisyonunda"
                  checked={input.neckTwist}
                  onChange={(v) => updateInput('neckTwist', v)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Boyun yana egilme"
                  description="Boyun lateral fleksiyon"
                  checked={input.neckSideBend}
                  onChange={(v) => updateInput('neckSideBend', v)}
                  modifier="+1"
                />
              </div>
              <Separator />
              <ScoreSelector
                title="Govde Pozisyonu"
                options={RULA_TRUNK_POSITIONS}
                value={input.trunkScore}
                onChange={(v) => updateInput('trunkScore', v)}
              />
              <div className="space-y-2">
                <AdjustmentCheckbox
                  label="Govde donmesi"
                  description="Govde rotasyon pozisyonunda"
                  checked={input.trunkTwist}
                  onChange={(v) => updateInput('trunkTwist', v)}
                  modifier="+1"
                />
                <AdjustmentCheckbox
                  label="Govde yana egilme"
                  description="Govde lateral fleksiyon"
                  checked={input.trunkSideBend}
                  onChange={(v) => updateInput('trunkSideBend', v)}
                  modifier="+1"
                />
              </div>
              <Separator />
              <ScoreSelector
                title="Bacak Pozisyonu"
                options={RULA_LEG_POSITIONS}
                value={input.legScore}
                onChange={(v) => updateInput('legScore', v)}
              />
            </CardContent>
          </Card>

          {/* Muscle Use, Force & Results */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kas Kullanimi ve Kuvvet</CardTitle>
                <CardDescription>Ek yuklenme skorlari</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ScoreSelector
                  title="Kas Kullanimi"
                  options={RULA_MUSCLE_USE}
                  value={input.muscleUse}
                  onChange={(v) => updateInput('muscleUse', v)}
                />
                <Separator />
                <ScoreSelector
                  title="Kuvvet / Yuk"
                  options={RULA_FORCE_LOAD}
                  value={input.forceLoad}
                  onChange={(v) => updateInput('forceLoad', v)}
                />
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
                      maxValue={GAUGE_CONFIGS.RULA.maxValue}
                      title="RULA Skoru"
                      ranges={GAUGE_CONFIGS.RULA.ranges}
                    />
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 gap-2 text-center text-sm">
                    <div>
                      <div className="text-muted-foreground">Bilek-Kol</div>
                      <div className="text-lg font-bold">{result.wristArmScore}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Boyun-Govde-Bacak</div>
                      <div className="text-lg font-bold">{result.neckTrunkLegScore}</div>
                    </div>
                  </div>

                  {(result.adjustedUpperArmScore !== input.upperArmScore ||
                    result.adjustedForearmScore !== input.forearmScore ||
                    result.adjustedWristScore !== input.wristScore ||
                    result.adjustedNeckScore !== input.neckScore ||
                    result.adjustedTrunkScore !== input.trunkScore) && (
                    <>
                      <Separator />
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-muted-foreground">Duzeltilmis Skorlar</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {result.adjustedUpperArmScore !== input.upperArmScore && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Ust Kol:</span>
                              <span className="font-medium">
                                {input.upperArmScore} → {result.adjustedUpperArmScore}
                              </span>
                            </div>
                          )}
                          {result.adjustedForearmScore !== input.forearmScore && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Onkol:</span>
                              <span className="font-medium">
                                {input.forearmScore} → {result.adjustedForearmScore}
                              </span>
                            </div>
                          )}
                          {result.adjustedWristScore !== input.wristScore && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Bilek:</span>
                              <span className="font-medium">
                                {input.wristScore} → {result.adjustedWristScore}
                              </span>
                            </div>
                          )}
                          {result.adjustedNeckScore !== input.neckScore && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Boyun:</span>
                              <span className="font-medium">
                                {input.neckScore} → {result.adjustedNeckScore}
                              </span>
                            </div>
                          )}
                          {result.adjustedTrunkScore !== input.trunkScore && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Govde:</span>
                              <span className="font-medium">
                                {input.trunkScore} → {result.adjustedTrunkScore}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Aksiyon Seviyesi</span>
                      <span className="font-bold">{result.actionLevel}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium">Gerekli Aksiyon</div>
                      <p className="text-sm text-muted-foreground">{result.actionRequired}</p>
                    </div>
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
                  { name: 'Ust Kol', baseValue: input.upperArmScore, min: 1, max: 6 },
                  { name: 'Onkol', baseValue: input.forearmScore, min: 1, max: 3 },
                  { name: 'Bilek', baseValue: input.wristScore, min: 1, max: 4 },
                  { name: 'Boyun', baseValue: input.neckScore, min: 1, max: 4 },
                  { name: 'Govde', baseValue: input.trunkScore, min: 1, max: 4 },
                  { name: 'Kas Kullanimi', baseValue: input.muscleUse, min: 0, max: 1 },
                  { name: 'Kuvvet Yuku', baseValue: input.forceLoad, min: 0, max: 2 },
                ] as AnalysisParamDef[]}
                calculateFn={(values: number[]) => {
                  const r = calculateRULA({
                    ...input,
                    upperArmScore: Math.round(values[0]),
                    forearmScore: Math.round(values[1]),
                    wristScore: Math.round(values[2]),
                    neckScore: Math.round(values[3]),
                    trunkScore: Math.round(values[4]),
                    muscleUse: Math.round(values[5]),
                    forceLoad: Math.round(values[6]),
                  })
                  return r.finalScore
                }}
                riskThresholds={[
                  { label: 'Dusuk (1-2)', maxValue: 2 },
                  { label: 'Orta (3-4)', maxValue: 4 },
                  { label: 'Yuksek (5-6)', maxValue: 6 },
                  { label: 'Cok Yuksek (7)', maxValue: 7 },
                ]}
              />
            )}
          </div>
        </div>

        <ReferenceCard
          references={[
            {
              authors: 'McAtamney, L. & Corlett, E.N.',
              year: 1993,
              title: 'RULA: a survey method for the investigation of work-related upper limb disorders',
              journal: 'Applied Ergonomics',
              volume: '24(2)',
              pages: '91-99',
            },
          ]}
        />
      </div>
    </AppLayout>
  )
}
