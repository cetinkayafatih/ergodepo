'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { runSensitivityAnalysis, type SensitivityParam, type SensitivityResult } from '@/lib/statistics/sensitivity-analysis'
import { runMonteCarlo, type MCParam, type MCResult } from '@/lib/statistics/monte-carlo'
import { TornadoChart } from '@/components/statistics/tornado-chart'
import { MonteCarloChart } from '@/components/statistics/monte-carlo-chart'
import { BarChart3, Dice6 } from 'lucide-react'

export interface AnalysisParamDef {
  name: string
  baseValue: number
  min: number
  max: number
  /** Standard deviation for Monte Carlo (defaults to 10% of base value) */
  stdDev?: number
}

interface StatisticalAnalysisPanelProps {
  /** Parameter definitions for the current calculator input */
  params: AnalysisParamDef[]
  /** Function that maps an array of values (same order as params) to a score */
  calculateFn: (values: number[]) => number
  /** Risk thresholds for Monte Carlo distribution (optional) */
  riskThresholds?: Array<{ label: string; maxValue: number }>
  /** Unit suffix for charts */
  unit?: string
}

export function StatisticalAnalysisPanel({
  params,
  calculateFn,
  riskThresholds,
  unit = '',
}: StatisticalAnalysisPanelProps) {
  const [sensitivityResults, setSensitivityResults] = useState<SensitivityResult[] | null>(null)
  const [mcResult, setMcResult] = useState<MCResult | null>(null)
  const [showSensitivity, setShowSensitivity] = useState(false)
  const [showMC, setShowMC] = useState(false)

  const handleSensitivity = useCallback(() => {
    if (showSensitivity) {
      setShowSensitivity(false)
      return
    }
    const sensParams: SensitivityParam[] = params.map((p) => ({
      name: p.name,
      baseValue: p.baseValue,
      minValue: p.min,
      maxValue: p.max,
    }))
    const results = runSensitivityAnalysis(sensParams, calculateFn, 20)
    setSensitivityResults(results)
    setShowSensitivity(true)
  }, [params, calculateFn, showSensitivity])

  const handleMonteCarlo = useCallback(() => {
    if (showMC) {
      setShowMC(false)
      return
    }
    const mcParams: MCParam[] = params.map((p) => ({
      name: p.name,
      mean: p.baseValue,
      stdDev: p.stdDev ?? (Math.abs(p.baseValue * 0.1) || 0.5),
      min: p.min,
      max: p.max,
    }))
    const result = runMonteCarlo(mcParams, calculateFn, 1000, riskThresholds)
    setMcResult(result)
    setShowMC(true)
  }, [params, calculateFn, riskThresholds, showMC])

  if (params.length === 0) return null

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          variant={showSensitivity ? 'default' : 'outline'}
          size="sm"
          onClick={handleSensitivity}
          className="flex-1"
        >
          <BarChart3 className="mr-2 h-4 w-4" />
          Duyarlilik Analizi
        </Button>
        <Button
          variant={showMC ? 'default' : 'outline'}
          size="sm"
          onClick={handleMonteCarlo}
          className="flex-1"
        >
          <Dice6 className="mr-2 h-4 w-4" />
          Monte Carlo
        </Button>
      </div>

      {showSensitivity && sensitivityResults && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Duyarlilik Analizi (Tornado Diyagrami)</CardTitle>
          </CardHeader>
          <CardContent>
            <TornadoChart results={sensitivityResults} />
            <p className="text-xs text-muted-foreground mt-2">
              Her parametre ±%20 degistirildiginde sonuc skorundaki degisimi gosterir.
              En etkili parametreler ustte yer alir.
            </p>
          </CardContent>
        </Card>
      )}

      {showMC && mcResult && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Monte Carlo Simulasyonu</CardTitle>
          </CardHeader>
          <CardContent>
            <MonteCarloChart result={mcResult} unit={unit} />
            <p className="text-xs text-muted-foreground mt-2">
              Parametrelere normal dagilim atanarak 1000 iterasyon ile olasilik dagilimi uretilmistir.
              %95 guven araligi kirmizi kesikli cizgilerle gosterilir.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
