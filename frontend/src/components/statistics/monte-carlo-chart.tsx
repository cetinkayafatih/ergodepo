'use client'

import dynamic from 'next/dynamic'
import type { MCResult } from '@/lib/statistics/monte-carlo'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface MonteCarloChartProps {
  result: MCResult
  title?: string
  unit?: string
}

export function MonteCarloChart({ result, title = 'Monte Carlo Simulasyonu', unit = '' }: MonteCarloChartProps) {
  return (
    <div className="space-y-4">
      <Plot
        data={[
          {
            type: 'histogram',
            x: result.scores,
            nbinsx: 30,
            marker: { color: '#3b82f6', line: { color: '#1e40af', width: 1 } },
            opacity: 0.75,
            name: 'Dagilim',
          } as never,
          // CI95 lower line
          {
            type: 'scatter',
            mode: 'lines',
            x: [result.ci95Low, result.ci95Low],
            y: [0, result.iterations / 10],
            line: { color: '#ef4444', width: 2, dash: 'dash' },
            name: `%2.5 (${result.ci95Low}${unit})`,
          } as never,
          // CI95 upper line
          {
            type: 'scatter',
            mode: 'lines',
            x: [result.ci95High, result.ci95High],
            y: [0, result.iterations / 10],
            line: { color: '#ef4444', width: 2, dash: 'dash' },
            name: `%97.5 (${result.ci95High}${unit})`,
          } as never,
          // Mean line
          {
            type: 'scatter',
            mode: 'lines',
            x: [result.mean, result.mean],
            y: [0, result.iterations / 10],
            line: { color: '#22c55e', width: 2 },
            name: `Ortalama (${result.mean}${unit})`,
          } as never,
        ]}
        layout={{
          title: { text: `${title} (n=${result.iterations})`, font: { size: 14 } },
          xaxis: { title: { text: `Skor${unit ? ` (${unit})` : ''}` } },
          yaxis: { title: { text: 'Frekans' } },
          margin: { l: 50, r: 30, t: 50, b: 50 },
          height: 350,
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          font: { family: 'inherit', size: 11 },
          legend: { orientation: 'h', y: -0.2 },
          showlegend: true,
          bargap: 0.05,
        }}
        config={{ displayModeBar: false, responsive: true }}
      />

      {/* Statistics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
        <div className="rounded-lg border p-3">
          <div className="text-xs text-muted-foreground">Ortalama</div>
          <div className="text-lg font-bold">{result.mean}{unit}</div>
        </div>
        <div className="rounded-lg border p-3">
          <div className="text-xs text-muted-foreground">Std Sapma</div>
          <div className="text-lg font-bold">{result.stdDev}{unit}</div>
        </div>
        <div className="rounded-lg border p-3">
          <div className="text-xs text-muted-foreground">%95 GA Alt</div>
          <div className="text-lg font-bold text-blue-600">{result.ci95Low}{unit}</div>
        </div>
        <div className="rounded-lg border p-3">
          <div className="text-xs text-muted-foreground">%95 GA Ust</div>
          <div className="text-lg font-bold text-red-600">{result.ci95High}{unit}</div>
        </div>
      </div>

      {/* Risk Distribution */}
      {Object.keys(result.riskDistribution).length > 0 && (
        <div className="space-y-2">
          <div className="text-sm font-medium">Risk Dagilimi</div>
          <div className="space-y-1">
            {Object.entries(result.riskDistribution).map(([label, pct]) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs w-32">{label}</span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-medium w-10 text-right">%{pct}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
