'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ReferenceCard } from '@/components/ui/reference-card'
import { RISK_LEVELS, type RiskLevel } from '@/types/database'
import {
  calculateOWAS,
  type OWASInput,
  BACK_POSITIONS,
  ARM_POSITIONS,
  LEG_POSITIONS,
  LOAD_FORCE_OPTIONS,
} from '@/lib/ergonomics/owas-calculator'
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

const initialInput: OWASInput = {
  backPosition: 1,
  armPosition: 1,
  legPosition: 1,
  loadForce: 1,
}

export default function OWASPage() {
  const [input, setInput] = useState<OWASInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateOWAS> | null>(null)

  const updateInput = (field: keyof OWASInput, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateOWAS(input)
    setResult(res)
    toast.success(`OWAS skoru hesaplandi: Aksiyon Kategorisi ${res.actionCategory}`)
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
            <h2 className="text-2xl font-bold tracking-tight">OWAS Degerlendirme</h2>
            <p className="text-muted-foreground">
              Ovako Working Posture Analysis - Is posturu analiz sistemi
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
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Postuur Secimi</CardTitle>
              <CardDescription>
                Calisan posturunun dort ana bilesenini degerlendirin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ScoreSelector
                title="Sirt Pozisyonu"
                options={BACK_POSITIONS}
                value={input.backPosition}
                onChange={(v) => updateInput('backPosition', v)}
              />

              <Separator />

              <ScoreSelector
                title="Kol Pozisyonu"
                options={ARM_POSITIONS}
                value={input.armPosition}
                onChange={(v) => updateInput('armPosition', v)}
              />

              <Separator />

              <ScoreSelector
                title="Bacak Pozisyonu"
                options={LEG_POSITIONS}
                value={input.legPosition}
                onChange={(v) => updateInput('legPosition', v)}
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

          {/* Results Section */}
          <div className="space-y-6">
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
                      {result.actionCategory}
                    </div>
                    <div className="mt-2 text-sm font-medium text-muted-foreground">
                      {result.actionLabel}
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
                      value={result.actionCategory}
                      maxValue={GAUGE_CONFIGS.OWAS.maxValue}
                      title="OWAS Aksiyon Kategorisi"
                      ranges={GAUGE_CONFIGS.OWAS.ranges}
                    />
                  </div>

                  <Separator />

                  <div>
                    <div className="text-sm font-medium">Aksiyon Onerileri</div>
                    <p className="text-sm text-muted-foreground">{result.actionDescription}</p>
                  </div>

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="font-medium text-muted-foreground">Secilen Posturler:</div>
                    <div className="space-y-1 pl-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Sirt:</span>
                        <span className="font-medium">{result.backLabel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Kollar:</span>
                        <span className="font-medium">{result.armLabel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bacaklar:</span>
                        <span className="font-medium">{result.legLabel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Yuk:</span>
                        <span className="font-medium">{result.loadLabel}</span>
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
                  { name: 'Sirt', baseValue: input.backPosition, min: 1, max: 4 },
                  { name: 'Kol', baseValue: input.armPosition, min: 1, max: 3 },
                  { name: 'Bacak', baseValue: input.legPosition, min: 1, max: 7 },
                  { name: 'Yuk', baseValue: input.loadForce, min: 1, max: 3 },
                ] as AnalysisParamDef[]}
                calculateFn={(values: number[]) => {
                  const r = calculateOWAS({
                    backPosition: Math.round(values[0]),
                    armPosition: Math.round(values[1]),
                    legPosition: Math.round(values[2]),
                    loadForce: Math.round(values[3]),
                  })
                  return r.actionCategory
                }}
                riskThresholds={[
                  { label: 'Normal (1)', maxValue: 1 },
                  { label: 'Dusuk (2)', maxValue: 2 },
                  { label: 'Belirgin (3)', maxValue: 3 },
                  { label: 'Cok Yuksek (4)', maxValue: 4 },
                ]}
              />
            )}

            <ReferenceCard
              references={[
                {
                  authors: 'Karhu, O., Kansi, P. & Kuorinka, I.',
                  year: 1977,
                  title: 'Correcting working postures in industry: A practical method for analysis',
                  journal: 'Applied Ergonomics',
                  volume: '8(4)',
                  pages: '199-201',
                },
              ]}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
