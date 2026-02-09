'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface RiskPoint {
  label: string
  probability: number // 1-5
  severity: number // 1-5
  color?: string
}

interface RiskMatrixProps {
  points: RiskPoint[]
  title?: string
  description?: string
}

const MATRIX_COLORS: string[][] = [
  // severity 1->5 (columns), probability 5->1 (rows top to bottom)
  // Row 5 (probability=5, highest)
  ['#fef08a', '#fed7aa', '#fecaca', '#ef4444', '#dc2626'],
  // Row 4
  ['#dcfce7', '#fef08a', '#fed7aa', '#fecaca', '#ef4444'],
  // Row 3
  ['#dcfce7', '#dcfce7', '#fef08a', '#fed7aa', '#fecaca'],
  // Row 2
  ['#bbf7d0', '#dcfce7', '#dcfce7', '#fef08a', '#fed7aa'],
  // Row 1 (probability=1, lowest)
  ['#bbf7d0', '#bbf7d0', '#dcfce7', '#dcfce7', '#fef08a'],
]

const SEVERITY_LABELS = ['Cok Dusuk', 'Dusuk', 'Orta', 'Yuksek', 'Cok Yuksek']
const PROBABILITY_LABELS = ['Cok Dusuk', 'Dusuk', 'Orta', 'Yuksek', 'Cok Yuksek']

export function RiskMatrix({ points, title, description }: RiskMatrixProps) {
  return (
    <div className="space-y-4">
      {title && (
        <div>
          <h3 className="text-sm font-medium">{title}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      )}

      <div className="overflow-x-auto">
        <div className="inline-block">
          {/* Y-axis label */}
          <div className="flex">
            <div className="w-20 flex items-center justify-center">
              <span className="text-xs font-medium text-muted-foreground -rotate-90 whitespace-nowrap">
                Olasilik
              </span>
            </div>
            <div className="flex-1">
              {/* Matrix grid */}
              <div className="grid grid-cols-5 gap-0.5">
                {[5, 4, 3, 2, 1].map((prob, probIdx) => (
                  [1, 2, 3, 4, 5].map((sev) => {
                    const cellPoints = points.filter(
                      (p) => p.probability === prob && p.severity === sev
                    )
                    return (
                      <div
                        key={`${prob}-${sev}`}
                        className="relative h-14 w-14 rounded-sm flex items-center justify-center text-[10px] font-medium"
                        style={{ backgroundColor: MATRIX_COLORS[probIdx][sev - 1] }}
                        title={`Olasilik: ${prob}, Siddet: ${sev}`}
                      >
                        {cellPoints.length > 0 && (
                          <div className="flex flex-wrap gap-0.5 justify-center">
                            {cellPoints.map((p, i) => (
                              <div
                                key={i}
                                className="h-4 w-4 rounded-full border-2 border-white shadow-sm flex items-center justify-center"
                                style={{ backgroundColor: p.color || '#1f2937' }}
                                title={p.label}
                              >
                                <span className="text-[7px] text-white font-bold">
                                  {p.label.charAt(0)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {cellPoints.length === 0 && (
                          <span className="text-muted-foreground/30">{prob * sev}</span>
                        )}
                      </div>
                    )
                  })
                )).flat()}
              </div>

              {/* X-axis labels */}
              <div className="grid grid-cols-5 gap-0.5 mt-1">
                {SEVERITY_LABELS.map((label, i) => (
                  <div key={i} className="text-center text-[10px] text-muted-foreground w-14">
                    {label}
                  </div>
                ))}
              </div>
              <div className="text-center text-xs font-medium text-muted-foreground mt-1">
                Siddet
              </div>
            </div>
          </div>

          {/* Y-axis labels */}
          <div className="flex mt-2">
            <div className="w-20" />
            <div className="flex-1">
              <div className="flex gap-3 flex-wrap">
                {points.map((p, i) => (
                  <div key={i} className="flex items-center gap-1 text-xs">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: p.color || '#1f2937' }}
                    />
                    <span>{p.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper to map ergonomic scores to risk matrix coordinates
export function mapScoreToRiskMatrix(
  method: string,
  score: number
): { probability: number; severity: number } {
  switch (method) {
    case 'REBA':
      if (score <= 1) return { probability: 1, severity: 1 }
      if (score <= 3) return { probability: 2, severity: 2 }
      if (score <= 7) return { probability: 3, severity: 3 }
      if (score <= 10) return { probability: 4, severity: 4 }
      return { probability: 5, severity: 5 }
    case 'RULA':
      if (score <= 2) return { probability: 1, severity: 2 }
      if (score <= 4) return { probability: 3, severity: 3 }
      if (score <= 6) return { probability: 4, severity: 4 }
      return { probability: 5, severity: 5 }
    case 'NIOSH':
      if (score <= 0.5) return { probability: 1, severity: 1 }
      if (score <= 1.0) return { probability: 2, severity: 2 }
      if (score <= 2.0) return { probability: 3, severity: 3 }
      if (score <= 3.0) return { probability: 4, severity: 4 }
      return { probability: 5, severity: 5 }
    case 'OWAS':
      return { probability: score, severity: score }
    case 'OCRA':
      if (score <= 7.5) return { probability: 1, severity: 1 }
      if (score <= 11) return { probability: 2, severity: 2 }
      if (score <= 14) return { probability: 3, severity: 3 }
      if (score <= 22.5) return { probability: 4, severity: 4 }
      return { probability: 5, severity: 5 }
    case 'Snook':
      if (score <= 0.5) return { probability: 1, severity: 1 }
      if (score <= 0.75) return { probability: 2, severity: 2 }
      if (score <= 1.0) return { probability: 3, severity: 3 }
      if (score <= 1.5) return { probability: 4, severity: 4 }
      return { probability: 5, severity: 5 }
    case 'JSI':
      if (score < 3) return { probability: 1, severity: 2 }
      if (score <= 5) return { probability: 2, severity: 3 }
      if (score <= 7) return { probability: 3, severity: 4 }
      return { probability: 5, severity: 5 }
    case 'QEC':
      if (score < 40) return { probability: 1, severity: 2 }
      if (score < 50) return { probability: 2, severity: 3 }
      if (score < 70) return { probability: 4, severity: 4 }
      return { probability: 5, severity: 5 }
    default:
      return { probability: 3, severity: 3 }
  }
}
