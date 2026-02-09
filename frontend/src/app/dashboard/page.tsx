'use client'

import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RISK_LEVELS, type RiskLevel } from '@/types/database'
import { RiskDonutChart } from '@/components/dashboard/risk-donut-chart'
import { TrendLineChart } from '@/components/dashboard/trend-line-chart'
import { ActivityBarChart } from '@/components/dashboard/activity-bar-chart'
import { BodyMap, type BodyRegionRisk } from '@/components/dashboard/body-map'
import {
  Users,
  AlertTriangle,
  Activity,
  TrendingDown,
  TrendingUp,
  Package,
  ClipboardCheck,
  ArrowRight,
  Timer,
  Target,
  Footprints,
  ShieldAlert,
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { RiskMatrix, mapScoreToRiskMatrix } from '@/components/ergonomics/risk-matrix'

// Demo data - will be replaced with Supabase queries
const riskDistribution: Record<RiskLevel, number> = {
  negligible: 5,
  low: 12,
  medium: 20,
  high: 6,
  very_high: 2,
}

const trendData = {
  labels: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12'],
  reba: [7.2, 7.0, 6.8, 6.5, 6.9, 6.3, 6.1, 5.8, 6.0, 5.5, 5.7, 5.4],
  rula: [5.1, 5.0, 4.8, 4.9, 4.5, 4.6, 4.3, 4.4, 4.1, 4.0, 3.9, 3.8],
  niosh: [1.8, 1.7, 1.9, 1.6, 1.5, 1.4, 1.6, 1.3, 1.2, 1.4, 1.1, 1.1],
}

const activityData = {
  days: ['Pzt', 'Sal', 'Car', 'Per', 'Cum', 'Cmt', 'Paz'],
  reba: [3, 2, 4, 1, 3, 0, 0],
  rula: [2, 1, 2, 3, 1, 0, 0],
  niosh: [1, 2, 1, 1, 2, 1, 0],
  owas: [0, 1, 1, 0, 1, 0, 0],
  ocra: [1, 0, 1, 1, 0, 0, 0],
}

const bodyRisks: BodyRegionRisk[] = [
  { region: 'neck', score: 3, maxScore: 6, label: 'Boyun' },
  { region: 'shoulder_left', score: 4, maxScore: 6, label: 'Sol Omuz' },
  { region: 'shoulder_right', score: 2, maxScore: 6, label: 'Sag Omuz' },
  { region: 'upper_back', score: 5, maxScore: 8, label: 'Ust Sirt' },
  { region: 'lower_back', score: 7, maxScore: 9, label: 'Bel' },
  { region: 'wrist_left', score: 3, maxScore: 6, label: 'Sol Bilek' },
  { region: 'wrist_right', score: 4, maxScore: 6, label: 'Sag Bilek' },
  { region: 'hip', score: 2, maxScore: 6, label: 'Kalca' },
  { region: 'knee_left', score: 2, maxScore: 4, label: 'Sol Diz' },
  { region: 'knee_right', score: 1, maxScore: 4, label: 'Sag Diz' },
]

const recentAssessments = [
  { id: '1', workerName: 'Ahmet Yilmaz', workstation: 'Dikis-1', type: 'REBA' as const, score: 9, riskLevel: 'high' as RiskLevel, date: '2025-01-15' },
  { id: '2', workerName: 'Fatma Demir', workstation: 'Paketleme-2', type: 'RULA' as const, score: 5, riskLevel: 'medium' as RiskLevel, date: '2025-01-14' },
  { id: '3', workerName: 'Mehmet Kaya', workstation: 'Depo-Kaldirma', type: 'NIOSH' as const, score: 2.1, riskLevel: 'high' as RiskLevel, date: '2025-01-14' },
  { id: '4', workerName: 'Ayse Ozturk', workstation: 'Dikis-3', type: 'REBA' as const, score: 4, riskLevel: 'medium' as RiskLevel, date: '2025-01-13' },
  { id: '5', workerName: 'Ali Can', workstation: 'Overlok-1', type: 'RULA' as const, score: 3, riskLevel: 'low' as RiskLevel, date: '2025-01-13' },
]

interface KPICardProps {
  title: string
  value: string | number
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  trend?: { value: number; direction: 'up' | 'down'; positive: boolean }
}

function KPICard({ title, value, subtitle, icon: Icon, trend }: KPICardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {trend && (
            <span className={`flex items-center gap-0.5 ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
              {trend.direction === 'up' ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              %{Math.abs(trend.value)}
            </span>
          )}
          <span>{subtitle}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Ergonomi ve depo yonetimi genel gorunum
          </p>
        </div>

        {/* Ergonomic KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Toplam Calisan"
            value={45}
            subtitle="aktif calisan"
            icon={Users}
          />
          <KPICard
            title="Yuksek Riskli"
            value={8}
            subtitle="calisan yuksek risk altinda"
            icon={AlertTriangle}
            trend={{ value: 12, direction: 'down', positive: true }}
          />
          <KPICard
            title="Ort. Risk Skoru"
            value="5.4"
            subtitle="REBA ortalamasi"
            icon={Activity}
            trend={{ value: 8, direction: 'down', positive: true }}
          />
          <KPICard
            title="Degerlendirme"
            value={128}
            subtitle="toplam degerlendirme"
            icon={ClipboardCheck}
            trend={{ value: 15, direction: 'up', positive: true }}
          />
        </div>

        {/* Warehouse KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Toplama Hizi"
            value="42"
            subtitle="satir/saat"
            icon={Timer}
            trend={{ value: 5, direction: 'up', positive: true }}
          />
          <KPICard
            title="Toplama Dogrulugu"
            value="%98.5"
            subtitle="dogru siparis orani"
            icon={Target}
            trend={{ value: 1.2, direction: 'up', positive: true }}
          />
          <KPICard
            title="Ort. Yurume Mesafesi"
            value="185m"
            subtitle="siparis basina"
            icon={Footprints}
            trend={{ value: 8, direction: 'down', positive: true }}
          />
          <KPICard
            title="Ort. Kaldirma Indeksi"
            value="1.1"
            subtitle="NIOSH LI ortalamasi"
            icon={ShieldAlert}
            trend={{ value: 18, direction: 'down', positive: true }}
          />
        </div>

        {/* Charts Row 1: Risk Distribution + Trend */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Risk Dagilimi</CardTitle>
              <CardDescription>Calisan bazinda ergonomik risk seviyeleri</CardDescription>
            </CardHeader>
            <CardContent>
              <RiskDonutChart data={riskDistribution} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Degerlendirme Trendi</CardTitle>
              <CardDescription>Son 12 hafta ortalama risk skoru degisimi</CardDescription>
            </CardHeader>
            <CardContent>
              <TrendLineChart data={trendData} />
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2: Body Map + Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Vucut Bolgesi Risk Haritasi</CardTitle>
              <CardDescription>Son degerlendirmelere gore vucut bolgeleri risk durumu</CardDescription>
            </CardHeader>
            <CardContent>
              <BodyMap risks={bodyRisks} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Haftalik Degerlendirme Aktivitesi</CardTitle>
              <CardDescription>Bu hafta yapilan degerlendirme sayilari</CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityBarChart data={activityData} />
            </CardContent>
          </Card>
        </div>

        {/* Risk Matrix */}
        <Card>
          <CardHeader>
            <CardTitle>Risk Matrisi (5x5)</CardTitle>
            <CardDescription>Son degerlendirmelerin olasilik-siddet dagilimi</CardDescription>
          </CardHeader>
          <CardContent>
            <RiskMatrix
              points={[
                { label: 'REBA', ...mapScoreToRiskMatrix('REBA', 9), color: '#ef4444' },
                { label: 'RULA', ...mapScoreToRiskMatrix('RULA', 5), color: '#f97316' },
                { label: 'NIOSH', ...mapScoreToRiskMatrix('NIOSH', 2.1), color: '#eab308' },
                { label: 'OWAS', ...mapScoreToRiskMatrix('OWAS', 3), color: '#3b82f6' },
                { label: 'OCRA', ...mapScoreToRiskMatrix('OCRA', 15.2), color: '#8b5cf6' },
              ]}
            />
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/ergonomics/reba">
            <Card className="cursor-pointer transition-colors hover:bg-muted/50">
              <CardContent className="flex items-center gap-3 p-4">
                <ClipboardCheck className="h-8 w-8 text-primary" />
                <div>
                  <div className="font-medium">Yeni REBA Degerlendirme</div>
                  <div className="text-xs text-muted-foreground">Tum vucut postuur analizi</div>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/warehouse/layout">
            <Card className="cursor-pointer transition-colors hover:bg-muted/50">
              <CardContent className="flex items-center gap-3 p-4">
                <Package className="h-8 w-8 text-primary" />
                <div>
                  <div className="font-medium">Depo Yerlesimi</div>
                  <div className="text-xs text-muted-foreground">2D depo haritasi tasarimi</div>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/integration">
            <Card className="cursor-pointer transition-colors hover:bg-muted/50">
              <CardContent className="flex items-center gap-3 p-4">
                <TrendingDown className="h-8 w-8 text-primary" />
                <div>
                  <div className="font-medium">Entegre Optimizasyon</div>
                  <div className="text-xs text-muted-foreground">Ergonomi + depo analizi</div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Recent Assessments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Son Degerlendirmeler</CardTitle>
              <CardDescription>En son yapilan ergonomi degerlendirmeleri</CardDescription>
            </div>
            <Link href="/ergonomics/reba">
              <Button variant="outline" size="sm">
                Tumu <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAssessments.map((assessment) => {
                const riskInfo = RISK_LEVELS[assessment.riskLevel]
                return (
                  <div
                    key={assessment.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: riskInfo.color }}
                      />
                      <div>
                        <div className="font-medium text-sm">{assessment.workerName}</div>
                        <div className="text-xs text-muted-foreground">
                          {assessment.workstation} - {assessment.type}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{assessment.score}</span>
                      <Badge className={riskInfo.bgColor} variant="secondary">
                        {riskInfo.label}
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
