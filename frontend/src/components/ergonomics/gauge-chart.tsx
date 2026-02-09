'use client'

import dynamic from 'next/dynamic'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface GaugeChartProps {
  value: number
  maxValue: number
  title: string
  ranges: Array<{
    min: number
    max: number
    color: string
    label: string
  }>
}

export function GaugeChart({ value, maxValue, title, ranges }: GaugeChartProps) {
  const steps = ranges.map((r) => ({
    range: [r.min, r.max],
    color: r.color,
  }))

  return (
    <Plot
      data={[
        {
          type: 'indicator',
          mode: 'gauge+number',
          value,
          title: { text: title, font: { size: 14 } },
          gauge: {
            axis: {
              range: [0, maxValue],
              tickwidth: 1,
              tickcolor: '#666',
            },
            bar: { color: '#1f2937', thickness: 0.15 },
            bgcolor: 'white',
            borderwidth: 1,
            bordercolor: '#e5e7eb',
            steps,
            threshold: {
              line: { color: '#1f2937', width: 4 },
              thickness: 0.75,
              value,
            },
          },
          number: {
            font: { size: 28 },
            suffix: '',
          },
        } as never,
      ]}
      layout={{
        width: 300,
        height: 200,
        margin: { t: 40, r: 25, l: 25, b: 10 },
        paper_bgcolor: 'transparent',
        font: { family: 'inherit' },
      }}
      config={{ displayModeBar: false, responsive: true }}
    />
  )
}

// Preset configurations for each calculator
export const GAUGE_CONFIGS = {
  REBA: {
    maxValue: 15,
    ranges: [
      { min: 0, max: 1, color: '#dcfce7', label: 'Ihmal Edilebilir' },
      { min: 1, max: 3, color: '#bbf7d0', label: 'Dusuk' },
      { min: 3, max: 7, color: '#fef08a', label: 'Orta' },
      { min: 7, max: 10, color: '#fed7aa', label: 'Yuksek' },
      { min: 10, max: 15, color: '#fecaca', label: 'Cok Yuksek' },
    ],
  },
  RULA: {
    maxValue: 7,
    ranges: [
      { min: 0, max: 2, color: '#dcfce7', label: 'Dusuk' },
      { min: 2, max: 4, color: '#fef08a', label: 'Orta' },
      { min: 4, max: 6, color: '#fed7aa', label: 'Yuksek' },
      { min: 6, max: 7, color: '#fecaca', label: 'Cok Yuksek' },
    ],
  },
  NIOSH: {
    maxValue: 3,
    ranges: [
      { min: 0, max: 1.0, color: '#dcfce7', label: 'Guvenli' },
      { min: 1.0, max: 2.0, color: '#fef08a', label: 'Risk Artmis' },
      { min: 2.0, max: 3.0, color: '#fecaca', label: 'Yuksek Risk' },
    ],
  },
  OWAS: {
    maxValue: 4,
    ranges: [
      { min: 0, max: 1, color: '#dcfce7', label: 'Normal' },
      { min: 1, max: 2, color: '#fef08a', label: 'Dusuk' },
      { min: 2, max: 3, color: '#fed7aa', label: 'Belirgin' },
      { min: 3, max: 4, color: '#fecaca', label: 'Cok Yuksek' },
    ],
  },
  OCRA: {
    maxValue: 22.5,
    ranges: [
      { min: 0, max: 7.5, color: '#dcfce7', label: 'Optimal' },
      { min: 7.5, max: 11, color: '#bbf7d0', label: 'Kabul Edilebilir' },
      { min: 11, max: 14, color: '#fef08a', label: 'Sinirda' },
      { min: 14, max: 22.5, color: '#fecaca', label: 'Yuksek' },
    ],
  },
  Snook: {
    maxValue: 2,
    ranges: [
      { min: 0, max: 0.75, color: '#dcfce7', label: 'Dusuk' },
      { min: 0.75, max: 1.0, color: '#fef08a', label: 'Orta' },
      { min: 1.0, max: 1.5, color: '#fed7aa', label: 'Yuksek' },
      { min: 1.5, max: 2, color: '#fecaca', label: 'Cok Yuksek' },
    ],
  },
  JSI: {
    maxValue: 14,
    ranges: [
      { min: 0, max: 3, color: '#dcfce7', label: 'Dusuk' },
      { min: 3, max: 5, color: '#fef08a', label: 'Belirsiz' },
      { min: 5, max: 7, color: '#fed7aa', label: 'Bazi Risk' },
      { min: 7, max: 14, color: '#fecaca', label: 'Tehlikeli' },
    ],
  },
  QEC: {
    maxValue: 100,
    ranges: [
      { min: 0, max: 40, color: '#dcfce7', label: 'Kabul Edilebilir' },
      { min: 40, max: 50, color: '#fef08a', label: 'Dusuk Maruziyet' },
      { min: 50, max: 70, color: '#fed7aa', label: 'Yuksek Maruziyet' },
      { min: 70, max: 100, color: '#fecaca', label: 'Cok Yuksek' },
    ],
  },
}
