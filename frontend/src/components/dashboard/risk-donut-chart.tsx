'use client'

import dynamic from 'next/dynamic'
import { RISK_LEVELS, type RiskLevel } from '@/types/database'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface RiskDonutChartProps {
  data: Record<RiskLevel, number>
}

export function RiskDonutChart({ data }: RiskDonutChartProps) {
  const levels = Object.entries(data) as [RiskLevel, number][]
  const labels = levels.map(([level]) => RISK_LEVELS[level].label)
  const values = levels.map(([, count]) => count)
  const colors = levels.map(([level]) => RISK_LEVELS[level].color)
  const total = values.reduce((a, b) => a + b, 0)

  return (
    <Plot
      data={[
        {
          type: 'pie',
          hole: 0.55,
          labels,
          values,
          marker: { colors },
          textinfo: 'label+percent',
          textposition: 'outside',
          hovertemplate: '%{label}: %{value} kisi (%{percent})<extra></extra>',
          pull: [0, 0, 0, 0.05, 0.08],
        },
      ]}
      layout={{
        height: 350,
        margin: { t: 30, b: 30, l: 30, r: 30 },
        showlegend: true,
        legend: {
          orientation: 'h',
          y: -0.1,
          x: 0.5,
          xanchor: 'center',
          font: { size: 11 },
        },
        annotations: [
          {
            text: `<b>${total}</b><br>Calisan`,
            showarrow: false,
            font: { size: 16 },
            x: 0.5,
            y: 0.5,
          },
        ],
        paper_bgcolor: 'transparent',
        plot_bgcolor: 'transparent',
        font: { family: 'Inter, system-ui, sans-serif' },
      }}
      config={{ displayModeBar: false, responsive: true }}
      className="w-full"
    />
  )
}
