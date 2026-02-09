'use client'

import dynamic from 'next/dynamic'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface HeatmapProps {
  gridWidth: number
  gridHeight: number
  visitCounts: number[][] // gridHeight rows x gridWidth columns
  title?: string
}

/**
 * Generate visit count matrix from path points.
 */
export function generateHeatmapData(
  paths: Array<{ points: Array<{ x: number; y: number }> }>,
  gridWidth: number,
  gridHeight: number,
): number[][] {
  const matrix: number[][] = Array.from({ length: gridHeight }, () =>
    Array(gridWidth).fill(0)
  )

  for (const path of paths) {
    for (const point of path.points) {
      const gx = Math.floor(Math.min(Math.max(point.x, 0), gridWidth - 1))
      const gy = Math.floor(Math.min(Math.max(point.y, 0), gridHeight - 1))
      matrix[gy][gx]++
    }
  }

  return matrix
}

export function ActivityHeatmap({ gridWidth, gridHeight, visitCounts, title = 'Aktivite Isi Haritasi' }: HeatmapProps) {
  // X and Y axis labels
  const xLabels = Array.from({ length: gridWidth }, (_, i) => `K${i + 1}`)
  const yLabels = Array.from({ length: gridHeight }, (_, i) => `S${i + 1}`)

  return (
    <Plot
      data={[
        {
          z: visitCounts,
          x: xLabels,
          y: yLabels,
          type: 'heatmap',
          colorscale: [
            [0, '#ffffff'],
            [0.2, '#fef9c3'],
            [0.4, '#fed7aa'],
            [0.6, '#fdba74'],
            [0.8, '#f87171'],
            [1, '#991b1b'],
          ],
          showscale: true,
          colorbar: {
            title: { text: 'Ziyaret', side: 'right' },
            thickness: 15,
          },
          hovertemplate: 'Kolon: %{x}<br>Satir: %{y}<br>Ziyaret: %{z}<extra></extra>',
        } as never,
      ]}
      layout={{
        title: { text: title, font: { size: 14 } },
        xaxis: {
          title: { text: 'Koridorlar' },
          side: 'bottom',
        },
        yaxis: {
          title: { text: 'Siralar' },
          autorange: 'reversed',
        },
        margin: { l: 60, r: 30, t: 50, b: 50 },
        height: 400,
        paper_bgcolor: 'transparent',
        plot_bgcolor: 'transparent',
        font: { family: 'inherit', size: 11 },
      }}
      config={{ displayModeBar: false, responsive: true }}
    />
  )
}
