'use client'

import dynamic from 'next/dynamic'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface TrendData {
  labels: string[]
  reba: number[]
  rula: number[]
  niosh: number[]
}

interface TrendLineChartProps {
  data: TrendData
}

export function TrendLineChart({ data }: TrendLineChartProps) {
  return (
    <Plot
      data={[
        {
          type: 'scatter',
          mode: 'lines+markers',
          name: 'REBA',
          x: data.labels,
          y: data.reba,
          line: { color: '#f97316', width: 2.5, shape: 'spline' },
          marker: { size: 6 },
          hovertemplate: 'REBA: %{y:.1f}<extra></extra>',
        },
        {
          type: 'scatter',
          mode: 'lines+markers',
          name: 'RULA',
          x: data.labels,
          y: data.rula,
          line: { color: '#3b82f6', width: 2.5, shape: 'spline' },
          marker: { size: 6 },
          hovertemplate: 'RULA: %{y:.1f}<extra></extra>',
        },
        {
          type: 'scatter',
          mode: 'lines+markers',
          name: 'NIOSH LI',
          x: data.labels,
          y: data.niosh,
          line: { color: '#8b5cf6', width: 2.5, shape: 'spline' },
          marker: { size: 6 },
          hovertemplate: 'NIOSH LI: %{y:.2f}<extra></extra>',
        },
      ]}
      layout={{
        height: 320,
        margin: { t: 20, b: 50, l: 50, r: 20 },
        xaxis: {
          title: { text: 'Hafta', font: { size: 12 } },
          tickangle: -45,
          gridcolor: '#e5e7eb',
        },
        yaxis: {
          title: { text: 'Ortalama Skor', font: { size: 12 } },
          gridcolor: '#e5e7eb',
          zeroline: false,
        },
        legend: {
          orientation: 'h',
          y: 1.12,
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
