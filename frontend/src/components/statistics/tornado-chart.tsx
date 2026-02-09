'use client'

import dynamic from 'next/dynamic'
import type { SensitivityResult } from '@/lib/statistics/sensitivity-analysis'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface TornadoChartProps {
  results: SensitivityResult[]
  title?: string
}

export function TornadoChart({ results, title = 'Duyarlilik Analizi' }: TornadoChartProps) {
  if (results.length === 0) return null

  const baseScore = results[0].baseScore
  const labels = results.map((r) => r.paramName)
  const lowDeltas = results.map((r) => r.lowScore - baseScore)
  const highDeltas = results.map((r) => r.highScore - baseScore)

  return (
    <Plot
      data={[
        {
          type: 'bar',
          orientation: 'h',
          y: labels,
          x: lowDeltas,
          name: 'Dusuk Deger',
          marker: { color: '#3b82f6' },
          hovertemplate: '%{y}: %{x:.2f}<extra>Dusuk</extra>',
        } as never,
        {
          type: 'bar',
          orientation: 'h',
          y: labels,
          x: highDeltas,
          name: 'Yuksek Deger',
          marker: { color: '#ef4444' },
          hovertemplate: '%{y}: %{x:.2f}<extra>Yuksek</extra>',
        } as never,
      ]}
      layout={{
        title: { text: title, font: { size: 14 } },
        barmode: 'relative',
        xaxis: {
          title: { text: `Baz Skor (${baseScore.toFixed(2)}) Etrafinda Degisim` },
          zeroline: true,
          zerolinewidth: 2,
          zerolinecolor: '#1f2937',
        },
        yaxis: {
          automargin: true,
        },
        margin: { l: 150, r: 30, t: 40, b: 50 },
        height: Math.max(250, results.length * 40 + 100),
        paper_bgcolor: 'transparent',
        plot_bgcolor: 'transparent',
        font: { family: 'inherit', size: 11 },
        legend: { orientation: 'h', y: -0.15 },
        showlegend: true,
      }}
      config={{ displayModeBar: false, responsive: true }}
    />
  )
}
