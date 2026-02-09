'use client'

import dynamic from 'next/dynamic'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface ActivityData {
  days: string[]
  reba: number[]
  rula: number[]
  niosh: number[]
  owas: number[]
  ocra: number[]
}

interface ActivityBarChartProps {
  data: ActivityData
}

export function ActivityBarChart({ data }: ActivityBarChartProps) {
  const barBase = {
    type: 'bar' as const,
    x: data.days,
  }

  return (
    <Plot
      data={[
        { ...barBase, y: data.reba, name: 'REBA', marker: { color: '#f97316' } },
        { ...barBase, y: data.rula, name: 'RULA', marker: { color: '#3b82f6' } },
        { ...barBase, y: data.niosh, name: 'NIOSH', marker: { color: '#8b5cf6' } },
        { ...barBase, y: data.owas, name: 'OWAS', marker: { color: '#22c55e' } },
        { ...barBase, y: data.ocra, name: 'OCRA', marker: { color: '#ec4899' } },
      ]}
      layout={{
        height: 300,
        barmode: 'stack',
        margin: { t: 20, b: 40, l: 40, r: 20 },
        xaxis: {
          gridcolor: '#e5e7eb',
        },
        yaxis: {
          title: { text: 'Degerlendirme Sayisi', font: { size: 12 } },
          gridcolor: '#e5e7eb',
          dtick: 1,
        },
        legend: {
          orientation: 'h',
          y: 1.15,
          x: 0.5,
          xanchor: 'center',
          font: { size: 11 },
        },
        paper_bgcolor: 'transparent',
        plot_bgcolor: 'transparent',
        font: { family: 'Inter, system-ui, sans-serif' },
        hovermode: 'x unified',
      }}
      config={{ displayModeBar: false, responsive: true }}
      className="w-full"
    />
  )
}
