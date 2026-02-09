'use client'

import dynamic from 'next/dynamic'
import type { SPCResult } from '@/lib/statistics/spc-charts'
import { Badge } from '@/components/ui/badge'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface SPCChartProps {
  result: SPCResult
  title?: string
  unit?: string
}

export function SPCChart({ result, title = 'Kontrol Grafigi', unit = '' }: SPCChartProps) {
  const labels = result.data.map((d) => d.label)
  const values = result.data.map((d) => d.value)
  const n = labels.length

  // Violation markers
  const violationIndices = result.outOfControl.map((v) => v.index)
  const violationValues = result.outOfControl.map((v) => v.value)
  const violationLabels = result.outOfControl.map((v) => v.label)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        <Badge
          variant="secondary"
          className={result.isInControl ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
        >
          {result.isInControl ? 'Kontrol Altinda' : 'Kontrol Disi'}
        </Badge>
      </div>

      <Plot
        data={[
          // Data line
          {
            type: 'scatter',
            mode: 'lines+markers',
            x: labels,
            y: values,
            name: 'Deger',
            line: { color: '#3b82f6', width: 2 },
            marker: { size: 6 },
          } as never,
          // Mean line
          {
            type: 'scatter',
            mode: 'lines',
            x: labels,
            y: Array(n).fill(result.mean),
            name: `Ortalama (${result.mean}${unit})`,
            line: { color: '#22c55e', width: 2 },
          } as never,
          // UCL
          {
            type: 'scatter',
            mode: 'lines',
            x: labels,
            y: Array(n).fill(result.ucl),
            name: `UCL (${result.ucl}${unit})`,
            line: { color: '#ef4444', width: 1.5, dash: 'dash' },
          } as never,
          // LCL
          {
            type: 'scatter',
            mode: 'lines',
            x: labels,
            y: Array(n).fill(result.lcl),
            name: `LCL (${result.lcl}${unit})`,
            line: { color: '#ef4444', width: 1.5, dash: 'dash' },
          } as never,
          // UWL
          {
            type: 'scatter',
            mode: 'lines',
            x: labels,
            y: Array(n).fill(result.uwl),
            name: `UWL (${result.uwl}${unit})`,
            line: { color: '#f97316', width: 1, dash: 'dot' },
          } as never,
          // LWL
          {
            type: 'scatter',
            mode: 'lines',
            x: labels,
            y: Array(n).fill(result.lwl),
            name: `LWL (${result.lwl}${unit})`,
            line: { color: '#f97316', width: 1, dash: 'dot' },
          } as never,
          // Violations
          ...(violationIndices.length > 0
            ? [
                {
                  type: 'scatter' as const,
                  mode: 'markers' as const,
                  x: violationLabels,
                  y: violationValues,
                  name: 'Ihlal',
                  marker: { color: '#ef4444', size: 12, symbol: 'x' },
                } as never,
              ]
            : []),
        ]}
        layout={{
          xaxis: { title: { text: 'Periyot' } },
          yaxis: { title: { text: `Deger${unit ? ` (${unit})` : ''}` } },
          margin: { l: 50, r: 30, t: 20, b: 50 },
          height: 300,
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          font: { family: 'inherit', size: 11 },
          legend: { orientation: 'h', y: -0.25 },
          showlegend: true,
        }}
        config={{ displayModeBar: false, responsive: true }}
      />

      {/* Violation details */}
      {result.outOfControl.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-red-600">Tespit Edilen Ihlaller</div>
          {result.outOfControl.map((v, i) => (
            <div key={i} className="flex items-start gap-2 rounded border border-red-200 bg-red-50 p-2 text-xs">
              <Badge variant="secondary" className="bg-red-100 text-red-800 shrink-0">
                {v.rule}
              </Badge>
              <div>
                <span className="font-medium">{v.label}:</span> {v.description}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded border p-2">
          <div className="text-muted-foreground">Ortalama</div>
          <div className="font-bold">{result.mean}{unit}</div>
        </div>
        <div className="rounded border p-2">
          <div className="text-muted-foreground">Sigma</div>
          <div className="font-bold">{result.sigma}{unit}</div>
        </div>
        <div className="rounded border p-2">
          <div className="text-muted-foreground">UCL / LCL</div>
          <div className="font-bold">{result.ucl} / {result.lcl}</div>
        </div>
      </div>
    </div>
  )
}
