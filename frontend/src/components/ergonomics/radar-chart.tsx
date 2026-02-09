'use client'

import dynamic from 'next/dynamic'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

export interface RadarDataPoint {
  method: string
  normalizedScore: number
  rawScore: number
  riskLevel: string
}

interface RadarChartProps {
  data: RadarDataPoint[]
}

function getRiskColor(level: string): string {
  const colors: Record<string, string> = {
    low: '#22c55e',
    medium: '#eab308',
    high: '#f97316',
    very_high: '#ef4444',
    negligible: '#22c55e',
  }
  return colors[level] || '#6b7280'
}

export function RadarChart({ data }: RadarChartProps) {
  const categories = data.map((d) => d.method)
  const values = data.map((d) => d.normalizedScore)
  const colors = data.map((d) => getRiskColor(d.riskLevel))

  // Close the polygon
  const closedCategories = [...categories, categories[0]]
  const closedValues = [...values, values[0]]

  return (
    <Plot
      data={[
        {
          type: 'scatterpolar',
          r: closedValues,
          theta: closedCategories,
          fill: 'toself',
          fillcolor: 'rgba(59, 130, 246, 0.15)',
          line: { color: '#3b82f6', width: 2.5 },
          marker: {
            size: 8,
            color: colors,
            line: { color: '#fff', width: 1.5 },
          },
          name: 'Normalize Skor',
          hovertemplate: '%{theta}<br>Normalize: %{r:.0f}/100<extra></extra>',
        },
        {
          type: 'scatterpolar',
          r: Array(closedCategories.length).fill(50),
          theta: closedCategories,
          line: { color: '#eab308', width: 1.5, dash: 'dash' },
          name: 'Orta Risk',
          hoverinfo: 'skip',
        },
        {
          type: 'scatterpolar',
          r: Array(closedCategories.length).fill(75),
          theta: closedCategories,
          line: { color: '#ef4444', width: 1.5, dash: 'dash' },
          name: 'Yuksek Risk',
          hoverinfo: 'skip',
        },
      ]}
      layout={{
        height: 400,
        margin: { t: 40, b: 40, l: 60, r: 60 },
        polar: {
          radialaxis: {
            visible: true,
            range: [0, 100],
            tickvals: [0, 25, 50, 75, 100],
            ticktext: ['0', '25', '50', '75', '100'],
            gridcolor: '#e5e7eb',
          },
          angularaxis: {
            gridcolor: '#e5e7eb',
          },
          bgcolor: 'transparent',
        },
        showlegend: true,
        legend: {
          orientation: 'h',
          y: -0.15,
          x: 0.5,
          xanchor: 'center',
          font: { size: 10 },
        },
        paper_bgcolor: 'transparent',
        font: { family: 'Inter, system-ui, sans-serif' },
      }}
      config={{ displayModeBar: false, responsive: true }}
      className="w-full"
    />
  )
}
