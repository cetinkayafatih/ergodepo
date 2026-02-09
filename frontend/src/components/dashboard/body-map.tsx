'use client'

import { useState } from 'react'

export type BodyRegion = 'neck' | 'shoulder_left' | 'shoulder_right' | 'upper_back' | 'lower_back' | 'wrist_left' | 'wrist_right' | 'hip' | 'knee_left' | 'knee_right'

export interface BodyRegionRisk {
  region: BodyRegion
  score: number
  maxScore: number
  label: string
}

interface BodyMapProps {
  risks: BodyRegionRisk[]
}

const REGION_LABELS: Record<BodyRegion, string> = {
  neck: 'Boyun',
  shoulder_left: 'Sol Omuz',
  shoulder_right: 'Sag Omuz',
  upper_back: 'Ust Sirt',
  lower_back: 'Bel',
  wrist_left: 'Sol Bilek',
  wrist_right: 'Sag Bilek',
  hip: 'Kalca',
  knee_left: 'Sol Diz',
  knee_right: 'Sag Diz',
}

function getRiskColor(score: number, maxScore: number): string {
  const ratio = score / maxScore
  if (ratio <= 0.25) return '#22c55e'
  if (ratio <= 0.5) return '#eab308'
  if (ratio <= 0.75) return '#f97316'
  return '#ef4444'
}

function getRiskLabel(score: number, maxScore: number): string {
  const ratio = score / maxScore
  if (ratio <= 0.25) return 'Dusuk'
  if (ratio <= 0.5) return 'Orta'
  if (ratio <= 0.75) return 'Yuksek'
  return 'Cok Yuksek'
}

export function BodyMap({ risks }: BodyMapProps) {
  const [hoveredRegion, setHoveredRegion] = useState<BodyRegion | null>(null)

  const riskMap = new Map(risks.map((r) => [r.region, r]))

  function getRegionColor(region: BodyRegion): string {
    const risk = riskMap.get(region)
    if (!risk) return '#d1d5db'
    return getRiskColor(risk.score, risk.maxScore)
  }

  function getRegionOpacity(region: BodyRegion): number {
    return hoveredRegion === region ? 1 : 0.75
  }

  const hoveredRisk = hoveredRegion ? riskMap.get(hoveredRegion) : null

  return (
    <div className="flex items-center justify-center gap-6">
      <svg viewBox="0 0 200 420" className="h-[350px] w-auto">
        {/* Head */}
        <circle cx="100" cy="30" r="22" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.5" />

        {/* Neck region */}
        <rect
          x="90"
          y="52"
          width="20"
          height="18"
          rx="4"
          fill={getRegionColor('neck')}
          opacity={getRegionOpacity('neck')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('neck')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Upper back / Torso */}
        <rect
          x="60"
          y="70"
          width="80"
          height="55"
          rx="8"
          fill={getRegionColor('upper_back')}
          opacity={getRegionOpacity('upper_back')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('upper_back')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Left shoulder */}
        <ellipse
          cx="48"
          cy="82"
          rx="16"
          ry="14"
          fill={getRegionColor('shoulder_left')}
          opacity={getRegionOpacity('shoulder_left')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('shoulder_left')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Right shoulder */}
        <ellipse
          cx="152"
          cy="82"
          rx="16"
          ry="14"
          fill={getRegionColor('shoulder_right')}
          opacity={getRegionOpacity('shoulder_right')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('shoulder_right')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Left upper arm */}
        <rect x="28" y="90" width="16" height="55" rx="6" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Right upper arm */}
        <rect x="156" y="90" width="16" height="55" rx="6" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Left wrist/forearm */}
        <rect
          x="24"
          y="145"
          width="14"
          height="40"
          rx="5"
          fill={getRegionColor('wrist_left')}
          opacity={getRegionOpacity('wrist_left')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('wrist_left')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Right wrist/forearm */}
        <rect
          x="162"
          y="145"
          width="14"
          height="40"
          rx="5"
          fill={getRegionColor('wrist_right')}
          opacity={getRegionOpacity('wrist_right')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('wrist_right')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Left hand */}
        <ellipse cx="31" cy="194" rx="8" ry="10" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Right hand */}
        <ellipse cx="169" cy="194" rx="8" ry="10" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Lower back / Abdomen */}
        <rect
          x="65"
          y="125"
          width="70"
          height="50"
          rx="6"
          fill={getRegionColor('lower_back')}
          opacity={getRegionOpacity('lower_back')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('lower_back')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Hip */}
        <rect
          x="65"
          y="175"
          width="70"
          height="30"
          rx="6"
          fill={getRegionColor('hip')}
          opacity={getRegionOpacity('hip')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('hip')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Left upper leg */}
        <rect x="68" y="205" width="26" height="70" rx="8" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Right upper leg */}
        <rect x="106" y="205" width="26" height="70" rx="8" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Left knee */}
        <ellipse
          cx="81"
          cy="285"
          rx="14"
          ry="12"
          fill={getRegionColor('knee_left')}
          opacity={getRegionOpacity('knee_left')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('knee_left')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Right knee */}
        <ellipse
          cx="119"
          cy="285"
          rx="14"
          ry="12"
          fill={getRegionColor('knee_right')}
          opacity={getRegionOpacity('knee_right')}
          className="cursor-pointer transition-opacity"
          onMouseEnter={() => setHoveredRegion('knee_right')}
          onMouseLeave={() => setHoveredRegion(null)}
        />

        {/* Left lower leg */}
        <rect x="70" y="297" width="22" height="65" rx="7" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Right lower leg */}
        <rect x="108" y="297" width="22" height="65" rx="7" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Left foot */}
        <ellipse cx="81" cy="372" rx="14" ry="8" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />

        {/* Right foot */}
        <ellipse cx="119" cy="372" rx="14" ry="8" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />
      </svg>

      {/* Legend and hover info */}
      <div className="space-y-4 min-w-[160px]">
        {hoveredRisk ? (
          <div className="rounded-lg border p-3 shadow-sm">
            <div className="text-sm font-medium">{REGION_LABELS[hoveredRegion!]}</div>
            <div className="mt-1 text-2xl font-bold" style={{ color: getRiskColor(hoveredRisk.score, hoveredRisk.maxScore) }}>
              {hoveredRisk.score}/{hoveredRisk.maxScore}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Risk: {getRiskLabel(hoveredRisk.score, hoveredRisk.maxScore)}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border p-3">
            <div className="text-sm text-muted-foreground">Bolge uzerine gelin</div>
          </div>
        )}

        {/* Risk legend */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Risk Seviyeleri</div>
          {[
            { color: '#22c55e', label: 'Dusuk' },
            { color: '#eab308', label: 'Orta' },
            { color: '#f97316', label: 'Yuksek' },
            { color: '#ef4444', label: 'Cok Yuksek' },
            { color: '#d1d5db', label: 'Veri Yok' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
              <span className="text-xs">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Region list */}
        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground">Bolge Skorlari</div>
          {risks.map((r) => (
            <div
              key={r.region}
              className="flex items-center justify-between text-xs"
              onMouseEnter={() => setHoveredRegion(r.region)}
              onMouseLeave={() => setHoveredRegion(null)}
            >
              <span>{REGION_LABELS[r.region]}</span>
              <span className="font-medium" style={{ color: getRiskColor(r.score, r.maxScore) }}>
                {r.score}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
