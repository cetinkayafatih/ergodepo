'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { RadarChart, type RadarDataPoint } from '@/components/ergonomics/radar-chart'
import { Calculator, BarChart3, ArrowLeftRight, TrendingDown, Sigma } from 'lucide-react'
import { toast } from 'sonner'
import { calculateCohensKappa } from '@/lib/statistics/cohens-kappa'

interface MethodScore {
  method: string
  rawScore: number
  maxScore: number
  normalizedScore: number
  riskLevel: string
  riskLevelKey: string
  strengths: string
  weaknesses: string
}

interface BeforeAfterEntry {
  label: string
  method: string
  beforeScore: number
  afterScore: number
  maxScore: number
}

// Normalization functions per plan spec
function normalizeScore(method: string, rawScore: number): { normalized: number; riskLevel: string; riskLevelKey: string } {
  let normalized = 0
  let riskLevel = ''
  let riskLevelKey = ''

  switch (method) {
    case 'REBA':
      normalized = (rawScore / 15) * 100
      if (rawScore <= 3) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore <= 7) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore <= 10) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'RULA':
      normalized = (rawScore / 7) * 100
      if (rawScore <= 2) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore <= 4) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore <= 6) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'NIOSH':
      normalized = Math.min(rawScore / 3, 1) * 100
      if (rawScore <= 1.0) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore <= 2.0) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore <= 3.0) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'OWAS':
      normalized = ((rawScore - 1) / 3) * 100
      if (rawScore === 1) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore === 2) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore === 3) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'OCRA':
      normalized = Math.min(rawScore / 22.5, 1) * 100
      if (rawScore <= 7.5) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore <= 14) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore <= 22.5) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'Snook':
      normalized = Math.min(rawScore / 2, 1) * 100
      if (rawScore <= 0.75) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore <= 1.0) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore <= 1.5) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'JSI':
      normalized = Math.min(rawScore / 14, 1) * 100
      if (rawScore < 3) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore <= 5) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore <= 7) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
    case 'QEC':
      normalized = rawScore
      if (rawScore < 40) { riskLevel = 'Dusuk Risk'; riskLevelKey = 'low' }
      else if (rawScore < 50) { riskLevel = 'Orta Risk'; riskLevelKey = 'medium' }
      else if (rawScore < 70) { riskLevel = 'Yuksek Risk'; riskLevelKey = 'high' }
      else { riskLevel = 'Cok Yuksek Risk'; riskLevelKey = 'very_high' }
      break
  }

  return { normalized: Math.round(normalized), riskLevel, riskLevelKey }
}

const METHOD_INFO: Record<string, { maxScore: number; strengths: string; weaknesses: string }> = {
  REBA: {
    maxScore: 15,
    strengths: 'Tum vucut degerlendirmesi, postuur odakli, genis uygulama alani',
    weaknesses: 'Tekrarli hareketleri sinirli degerlendirir, subjektif puanlama',
  },
  RULA: {
    maxScore: 7,
    strengths: 'Ust uzuv detayli analizi, bilgisayar isi icin uygun',
    weaknesses: 'Alt uzuv sinirli, statik postuur odakli',
  },
  NIOSH: {
    maxScore: 3,
    strengths: 'Nicel kaldirma analizi, bilimsel formul, RWL hesaplama',
    weaknesses: 'Sadece kaldirma, asimetrik gorevler icin sinirli',
  },
  OWAS: {
    maxScore: 4,
    strengths: 'Hizli tarama, saha gozlemi icin uygun, zaman etkin',
    weaknesses: 'Kaba kategorileme, detay yetersiz, el/bilek yok',
  },
  OCRA: {
    maxScore: 22.5,
    strengths: 'Tekrarli hareketler icin en detayli, sure bazli, EN 1005-5',
    weaknesses: 'Karmasik hesaplama, postuur sinirli',
  },
  Snook: {
    maxScore: 2,
    strengths: 'Itme/cekme/tasima icin standart, tablo bazli, kolay uygulama',
    weaknesses: 'Sadece MMH gorevleri, postuur analizi yok',
  },
  JSI: {
    maxScore: 14,
    strengths: 'El yogun gorevler icin ozel, 6 carpanli detayli analiz, distal UE odakli',
    weaknesses: 'Sadece el/bilek, tum vucut analizi yok',
  },
  QEC: {
    maxScore: 100,
    strengths: 'Cok kaynakli degerlendirme (gozlemci+calisan), hizli tarama, psikososyal faktorler',
    weaknesses: 'Kaba kategorileme, detayli postuur analizi yetersiz',
  },
}

const RISK_COLORS: Record<string, string> = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  very_high: '#ef4444',
}

const RISK_BG: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  very_high: 'bg-red-100 text-red-800',
}

export default function ComparisonPage() {
  const [scores, setScores] = useState<Record<string, number>>({
    REBA: 9,
    RULA: 5,
    NIOSH: 1.8,
    OWAS: 3,
    OCRA: 15.2,
    Snook: 1.2,
    JSI: 5.06,
    QEC: 55,
  })

  const [beforeAfterEntries, setBeforeAfterEntries] = useState<BeforeAfterEntry[]>([
    { label: 'Dikis Hatti 1', method: 'REBA', beforeScore: 10, afterScore: 5, maxScore: 15 },
    { label: 'Depo Kaldirma', method: 'NIOSH', beforeScore: 2.1, afterScore: 1.0, maxScore: 3 },
    { label: 'Paketleme', method: 'RULA', beforeScore: 6, afterScore: 3, maxScore: 7 },
    { label: 'El Arabasi Itme', method: 'Snook', beforeScore: 1.5, afterScore: 0.8, maxScore: 2 },
  ])

  const methods = Object.keys(scores)
  const methodScores: MethodScore[] = methods.map((method) => {
    const raw = scores[method]
    const info = METHOD_INFO[method]
    const { normalized, riskLevel, riskLevelKey } = normalizeScore(method, raw)
    return {
      method,
      rawScore: raw,
      maxScore: info.maxScore,
      normalizedScore: normalized,
      riskLevel,
      riskLevelKey,
      strengths: info.strengths,
      weaknesses: info.weaknesses,
    }
  })

  const radarData: RadarDataPoint[] = methodScores.map((ms) => ({
    method: ms.method,
    normalizedScore: ms.normalizedScore,
    rawScore: ms.rawScore,
    riskLevel: ms.riskLevelKey,
  }))

  // Agreement analysis
  const riskCounts = methodScores.reduce<Record<string, number>>((acc, ms) => {
    acc[ms.riskLevelKey] = (acc[ms.riskLevelKey] || 0) + 1
    return acc
  }, {})
  const dominantRisk = Object.entries(riskCounts).sort((a, b) => b[1] - a[1])[0]
  const agreementPercent = Math.round((dominantRisk[1] / methods.length) * 100)

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Coklu Yontem Karsilastirmasi</h1>
          <p className="text-muted-foreground mt-1">
            Farkli ergonomik degerlendirme yontemlerinin sonuclarini karsilastirin
          </p>
        </div>

        <Tabs defaultValue="comparison">
          <TabsList>
            <TabsTrigger value="comparison" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Yontem Karsilastirmasi
            </TabsTrigger>
            <TabsTrigger value="before-after" className="gap-2">
              <ArrowLeftRight className="h-4 w-4" />
              Once / Sonra
            </TabsTrigger>
          </TabsList>

          {/* Method Comparison Tab */}
          <TabsContent value="comparison" className="space-y-6">
            {/* Score Input */}
            <Card>
              <CardHeader>
                <CardTitle>Degerlendirme Skorlari</CardTitle>
                <CardDescription>Her yontem icin elde edilen ham skorlari girin</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {methods.map((method) => (
                    <div key={method} className="space-y-2">
                      <Label className="text-xs">{method}</Label>
                      <Input
                        type="number"
                        value={scores[method]}
                        onChange={(e) => setScores({ ...scores, [method]: Number(e.target.value) })}
                        step={method === 'NIOSH' || method === 'Snook' ? 0.1 : 1}
                        min={0}
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Maks: {METHOD_INFO[method].maxScore}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Radar Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Radar Grafigi</CardTitle>
                  <CardDescription>Normalize edilmis skorlar (0-100)</CardDescription>
                </CardHeader>
                <CardContent>
                  <RadarChart data={radarData} />
                </CardContent>
              </Card>

              {/* Agreement Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Uyum Analizi</CardTitle>
                  <CardDescription>Yontemler arasi uyum durumu</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="text-center">
                    <div className="text-5xl font-bold" style={{ color: RISK_COLORS[dominantRisk[0]] }}>
                      %{agreementPercent}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Yontemlerin %{agreementPercent}&apos;i ayni risk seviyesinde uzlasti
                    </p>
                  </div>

                  <div className="space-y-3">
                    {Object.entries(riskCounts).map(([key, count]) => {
                      const label = methodScores.find((ms) => ms.riskLevelKey === key)?.riskLevel || key
                      return (
                        <div key={key} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: RISK_COLORS[key] }} />
                            <span className="text-sm">{label}</span>
                          </div>
                          <span className="text-sm font-medium">{count} yontem</span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="rounded-lg bg-muted p-4">
                    <p className="text-sm font-medium mb-2">Akademik Yorum</p>
                    <p className="text-xs text-muted-foreground">
                      {agreementPercent >= 80
                        ? 'Yontemler arasinda yuksek uyum mevcut. Sonuclar guvenilir kabul edilebilir.'
                        : agreementPercent >= 50
                        ? 'Yontemler arasinda kismi uyum var. Farkliliklar her yontemin odak noktasinin farkli olmasindan kaynaklanabilir.'
                        : 'Yontemler arasinda dusuk uyum var. Gorev detayli incelenmeli, en yuksek riski gosteren yontem oncelikli alinmalidir.'}
                    </p>
                  </div>

                  {/* Cohen's Kappa */}
                  {(() => {
                    const riskCategories = methodScores.map((ms) => ms.riskLevelKey)
                    // Pair-wise kappa: first half vs second half methods
                    const half = Math.floor(riskCategories.length / 2)
                    if (half < 1) return null
                    const rater1 = riskCategories.slice(0, half)
                    const rater2 = riskCategories.slice(half, half * 2)
                    const kappa = calculateCohensKappa(rater1, rater2)

                    return (
                      <div className="rounded-lg border p-4 mt-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Sigma className="h-4 w-4 text-primary" />
                          <p className="text-sm font-medium">Cohen&apos;s Kappa (Yontemler Arasi Uyum)</p>
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <div className="text-2xl font-bold text-primary">{kappa.kappa.toFixed(3)}</div>
                            <div className="text-xs text-muted-foreground">Kappa (K)</div>
                          </div>
                          <div>
                            <div className="text-lg font-semibold">{kappa.observedAgreement.toFixed(3)}</div>
                            <div className="text-xs text-muted-foreground">Po (Gozlenen)</div>
                          </div>
                          <div>
                            <div className="text-lg font-semibold">{kappa.expectedAgreement.toFixed(3)}</div>
                            <div className="text-xs text-muted-foreground">Pe (Beklenen)</div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground text-center">
                          {kappa.interpretation}
                        </div>
                        <div className="mt-2 text-[10px] text-muted-foreground">
                          K = (Po - Pe) / (1 - Pe) | Landis & Koch (1977) yorumu
                        </div>
                      </div>
                    )
                  })()}
                </CardContent>
              </Card>
            </div>

            {/* Comparison Table */}
            <Card>
              <CardHeader>
                <CardTitle>Karsilastirma Tablosu</CardTitle>
                <CardDescription>Her yontemin guclu ve zayif yonleri ile birlikte karsilastirma</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Yontem</TableHead>
                        <TableHead>Ham Skor</TableHead>
                        <TableHead>Normalize (0-100)</TableHead>
                        <TableHead>Risk Seviyesi</TableHead>
                        <TableHead>Guclu Yonler</TableHead>
                        <TableHead>Zayif Yonler</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {methodScores.map((ms) => (
                        <TableRow key={ms.method}>
                          <TableCell className="font-medium">{ms.method}</TableCell>
                          <TableCell>{ms.rawScore}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${ms.normalizedScore}%`,
                                    backgroundColor: RISK_COLORS[ms.riskLevelKey],
                                  }}
                                />
                              </div>
                              <span className="text-sm font-medium w-8">{ms.normalizedScore}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={RISK_BG[ms.riskLevelKey]} variant="secondary">
                              {ms.riskLevel}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs max-w-[200px]">{ms.strengths}</TableCell>
                          <TableCell className="text-xs max-w-[200px]">{ms.weaknesses}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Before/After Tab */}
          <TabsContent value="before-after" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Once / Sonra Karsilastirmasi</CardTitle>
                <CardDescription>
                  Degisiklik oncesi ve sonrasi degerlendirme sonuclarini karsilastirin.
                  Iyilestirme calismalari sonrasi ne kadar fark olustugunu gorsellestirin.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Gorev/Istasyon</TableHead>
                        <TableHead>Yontem</TableHead>
                        <TableHead>Onceki Skor</TableHead>
                        <TableHead>Sonraki Skor</TableHead>
                        <TableHead>Degisim</TableHead>
                        <TableHead>Iyilesme %</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {beforeAfterEntries.map((entry, i) => {
                        const change = entry.afterScore - entry.beforeScore
                        const improvement = entry.beforeScore > 0
                          ? ((entry.beforeScore - entry.afterScore) / entry.beforeScore) * 100
                          : 0
                        const isImproved = change < 0

                        return (
                          <TableRow key={i}>
                            <TableCell className="font-medium">{entry.label}</TableCell>
                            <TableCell>{entry.method}</TableCell>
                            <TableCell>
                              <span className="text-red-600 font-medium">{entry.beforeScore}</span>
                            </TableCell>
                            <TableCell>
                              <span className="text-green-600 font-medium">{entry.afterScore}</span>
                            </TableCell>
                            <TableCell>
                              <span className={isImproved ? 'text-green-600' : 'text-red-600'}>
                                {change > 0 ? '+' : ''}{change.toFixed(1)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge className={isImproved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} variant="secondary">
                                {isImproved ? (
                                  <><TrendingDown className="h-3 w-3 mr-1" />%{improvement.toFixed(0)} iyilesme</>
                                ) : (
                                  `%${Math.abs(improvement).toFixed(0)} kotu`
                                )}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Summary */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-green-600">
                        %{Math.round(
                          beforeAfterEntries.reduce((sum, e) => {
                            return sum + (e.beforeScore > 0 ? ((e.beforeScore - e.afterScore) / e.beforeScore) * 100 : 0)
                          }, 0) / beforeAfterEntries.length
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Ortalama Iyilesme</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {beforeAfterEntries.length}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Karsilastirilan Gorev</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-green-600">
                        {beforeAfterEntries.filter((e) => e.afterScore < e.beforeScore).length}/{beforeAfterEntries.length}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Iyilesen Gorev</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  )
}
