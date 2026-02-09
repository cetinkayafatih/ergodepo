'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { FileText, User, Building2, Package, TrendingUp, Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { pdf } from '@react-pdf/renderer'
import { ErgonomicReportPDF, type ErgonomicReportData } from '@/lib/pdf/ergonomic-report'
import { WarehouseReportPDF, type WarehouseReportData } from '@/lib/pdf/warehouse-report'
import { IntegratedReportPDF, type IntegratedReportData } from '@/lib/pdf/integrated-report'

interface Report {
  id: string
  type: string
  name: string
  date: string
  status: 'completed' | 'processing' | 'failed'
  reportKind: 'worker' | 'workstation' | 'warehouse' | 'optimization'
  selection?: string
}

interface ReportType {
  id: 'worker' | 'workstation' | 'warehouse' | 'optimization'
  title: string
  description: string
  icon: React.ReactNode
  needsSelection: boolean
  selectionLabel?: string
  selectionOptions?: string[]
}

const REPORT_TYPES: ReportType[] = [
  {
    id: 'worker',
    title: 'Calisan Raporu',
    description: 'Secilen calisanin ergonomik degerlendirme raporu',
    icon: <User className="h-8 w-8" />,
    needsSelection: true,
    selectionLabel: 'Calisan',
    selectionOptions: ['Ahmet Yilmaz', 'Ayse Kaya', 'Mehmet Demir', 'Fatma Ozturk'],
  },
  {
    id: 'workstation',
    title: 'Is Istasyonu Raporu',
    description: 'Is istasyonu bazli risk analizi ve oneriler',
    icon: <Building2 className="h-8 w-8" />,
    needsSelection: true,
    selectionLabel: 'Is Istasyonu',
    selectionOptions: ['Dikis Hatti 1', 'Paketleme Alani A', 'Depo Raflari', 'Kalite Masasi'],
  },
  {
    id: 'warehouse',
    title: 'Depo Genel Durum Raporu',
    description: 'Depo operasyonlari, verimlilik ve ergonomi analizi',
    icon: <Package className="h-8 w-8" />,
    needsSelection: false,
  },
  {
    id: 'optimization',
    title: 'Optimizasyon Oneri Raporu',
    description: 'Ergonomi ve depo entegrasyonu optimizasyon onerileri',
    icon: <TrendingUp className="h-8 w-8" />,
    needsSelection: false,
  },
]

function getDemoErgonomicData(workerName: string): ErgonomicReportData {
  return {
    workerName,
    workstation: 'Dikis Hatti 1',
    assessmentType: 'REBA',
    assessmentDate: new Date().toLocaleDateString('tr-TR'),
    assessedBy: 'Muhendis - Ergonomi Uzmani',
    finalScore: 9,
    riskLevel: 'high',
    actionRequired: 'Hemen iyilestirme gerekli. Is istasyonu yeniden duzenlenmelidir.',
    scores: [
      { label: 'Govde Skoru', value: 4 },
      { label: 'Boyun Skoru', value: 2 },
      { label: 'Bacak Skoru', value: 3 },
      { label: 'Ust Kol Skoru', value: 4 },
      { label: 'Onkol Skoru', value: 2 },
      { label: 'Bilek Skoru', value: 2 },
      { label: 'Yuk/Kuvvet', value: 2 },
      { label: 'Kavrama', value: 1 },
      { label: 'Skor A (Govde+Boyun+Bacak)', value: 7 },
      { label: 'Skor B (Kollar+Bilek)', value: 6 },
      { label: 'Skor C', value: 8 },
      { label: 'Aktivite Skoru', value: 1 },
      { label: 'Final Skor', value: 9 },
    ],
    recommendations: [
      'Govde bukulmesini azaltmak icin calisma yuzeyinin yuksekligi ayarlanmalidir.',
      'Boyun pozisyonunu iyilestirmek icin monitor/malzeme yuksekligi goz hizasina getirilmelidir.',
      'Tekrarli hareketleri azaltmak icin is rotasyonu uygulanmalidir.',
      'Kaldirma gorevleri icin mekanik asist ekipmanlari saglanmalidir.',
      'Calisan ergonomi egitimi programina dahil edilmelidir.',
      'Is istasyonu 3 ay icinde yeniden degerlendirilmelidir.',
    ],
  }
}

function getDemoWarehouseData(): WarehouseReportData {
  return {
    reportDate: new Date().toLocaleDateString('tr-TR'),
    warehouseName: 'Ana Depo',
    totalProducts: 156,
    totalLocations: 240,
    occupancyRate: 72,
    abcDistribution: [
      { className: 'A', count: 24, valuePercent: 78.5 },
      { className: 'B', count: 47, valuePercent: 15.2 },
      { className: 'C', count: 85, valuePercent: 6.3 },
    ],
    routingAlgorithm: 'S-Shape',
    avgDistance: 185,
    avgTime: 420,
    recommendations: [
      'A sinifi urunler altin zona (raf seviyesi 2-3) yerlestirilmelidir.',
      'S-shape rotalama politikasi mevcut durumda en verimli sonucu vermektedir.',
      'Koridor genisligi dar noktalarda en az 2.5m olacak sekilde duzenlenmeli.',
      'Agir urunler (>15kg) alt raf seviyesine (seviye 1) tasinmalidir.',
      'Hareket yogunlugu yuksek bolgeler icin ek aydınlatma saglanmalidir.',
    ],
    ergonomicMetrics: {
      avgLiftingIndex: 1.15,
      highRiskLocations: 12,
      goldenZoneUtilization: 68,
    },
  }
}

function getDemoIntegratedData(): IntegratedReportData {
  return {
    reportDate: new Date().toLocaleDateString('tr-TR'),
    reportTitle: 'Kapsamli Ergonomi ve Depo Analizi',
    totalAssessments: 128,
    totalWorkers: 45,
    avgOverallRisk: 5.4,
    cumulativeFatigueScore: 42,
    assessmentSummaries: [
      { type: 'REBA', count: 45, avgScore: 6.2, riskLevel: 'Orta-Yuksek' },
      { type: 'RULA', count: 38, avgScore: 4.5, riskLevel: 'Orta' },
      { type: 'NIOSH', count: 25, avgScore: 1.3, riskLevel: 'Orta' },
      { type: 'OWAS', count: 12, avgScore: 2.1, riskLevel: 'Dusuk-Orta' },
      { type: 'OCRA', count: 8, avgScore: 15.2, riskLevel: 'Orta' },
    ],
    beforeAfter: [
      { metric: 'REBA Ortalamasi', before: 7.2, after: 5.4, unit: '' },
      { metric: 'NIOSH LI Ortalamasi', before: 1.8, after: 1.1, unit: '' },
      { metric: 'Yurume Mesafesi', before: 240, after: 185, unit: 'm' },
      { metric: 'Toplama Suresi', before: 520, after: 420, unit: 'sn' },
    ],
    priorityRecommendations: [
      {
        description: 'Dikis hatti 1 is istasyonu yukseklik ayarlanmalidir',
        priority: 'high',
        expectedImprovement: 35,
        category: 'Ergonomi',
      },
      {
        description: 'Depo A sinifi urunler altin zona tasinmalidir',
        priority: 'high',
        expectedImprovement: 25,
        category: 'Yerlesim',
      },
      {
        description: 'Kaldirma gorevleri icin mekanik asist ekipmani saglanmalidir',
        priority: 'medium',
        expectedImprovement: 20,
        category: 'Ekipman',
      },
      {
        description: 'Tum calisanlara ergonomi egitimi verilmelidir',
        priority: 'medium',
        expectedImprovement: 15,
        category: 'Egitim',
      },
      {
        description: 'Is rotasyonu programi uygulanmalidir',
        priority: 'low',
        expectedImprovement: 10,
        category: 'Organizasyon',
      },
    ],
  }
}

async function downloadPDF(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([
    {
      id: '1',
      type: 'Calisan Raporu',
      name: 'Ahmet Yilmaz - Ergonomik Degerlendirme',
      date: '2024-02-07',
      status: 'completed',
      reportKind: 'worker',
      selection: 'Ahmet Yilmaz',
    },
    {
      id: '2',
      type: 'Depo Genel Durum',
      name: 'Ocak 2024 Depo Performans Raporu',
      date: '2024-02-01',
      status: 'completed',
      reportKind: 'warehouse',
    },
    {
      id: '3',
      type: 'Optimizasyon Onerileri',
      name: 'Q1 2024 Optimizasyon Analizi',
      date: '2024-01-28',
      status: 'completed',
      reportKind: 'optimization',
    },
  ])
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)
  const [selections, setSelections] = useState<Record<string, string>>({})

  const generateAndDownloadPDF = async (reportKind: string, selection?: string) => {
    let blob: Blob

    switch (reportKind) {
      case 'worker':
      case 'workstation': {
        const data = getDemoErgonomicData(selection || 'Calisan')
        if (reportKind === 'workstation') {
          data.workstation = selection || 'Is Istasyonu'
          data.workerName = 'Tum Calisanlar'
        }
        blob = await pdf(<ErgonomicReportPDF data={data} />).toBlob()
        break
      }
      case 'warehouse': {
        const data = getDemoWarehouseData()
        blob = await pdf(<WarehouseReportPDF data={data} />).toBlob()
        break
      }
      case 'optimization': {
        const data = getDemoIntegratedData()
        blob = await pdf(<IntegratedReportPDF data={data} />).toBlob()
        break
      }
      default:
        throw new Error('Bilinmeyen rapor tipi')
    }

    const dateStr = new Date().toISOString().split('T')[0]
    const fileName = `ErgoDepo_${reportKind}_${dateStr}.pdf`
    await downloadPDF(blob, fileName)
  }

  const generateReport = async (reportType: ReportType) => {
    if (reportType.needsSelection && !selections[reportType.id]) {
      toast.error('Lutfen bir secim yapin')
      return
    }

    setGeneratingReport(reportType.id)

    try {
      await generateAndDownloadPDF(reportType.id, selections[reportType.id])

      const newReport: Report = {
        id: Date.now().toString(),
        type: reportType.title,
        name: reportType.needsSelection
          ? `${selections[reportType.id]} - ${reportType.title}`
          : reportType.title,
        date: new Date().toISOString().split('T')[0],
        status: 'completed',
        reportKind: reportType.id,
        selection: selections[reportType.id],
      }

      setReports([newReport, ...reports])
      toast.success('Rapor basariyla olusturuldu ve indirildi!')
    } catch (error) {
      toast.error('Rapor olusturulurken hata olustu')
      console.error('PDF generation error:', error)
    } finally {
      setGeneratingReport(null)
    }
  }

  const downloadReport = async (report: Report) => {
    try {
      await generateAndDownloadPDF(report.reportKind, report.selection)
      toast.success('Rapor indiriliyor...')
    } catch (error) {
      toast.error('Rapor indirilirken hata olustu')
      console.error('PDF download error:', error)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Raporlar</h1>
          <p className="text-muted-foreground mt-1">
            Ergonomik ve depo analiz raporlarini PDF olarak olusturun ve indirin
          </p>
        </div>

        {/* Report type cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REPORT_TYPES.map((reportType) => (
            <Card key={reportType.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    {reportType.icon}
                  </div>
                  {generatingReport === reportType.id && (
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  )}
                </div>
                <CardTitle className="mt-4">{reportType.title}</CardTitle>
                <CardDescription>{reportType.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {reportType.needsSelection && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{reportType.selectionLabel}</label>
                    <Select
                      value={selections[reportType.id] || ''}
                      onValueChange={(value) =>
                        setSelections({ ...selections, [reportType.id]: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Secin" />
                      </SelectTrigger>
                      <SelectContent>
                        {reportType.selectionOptions?.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button
                  onClick={() => generateReport(reportType)}
                  disabled={generatingReport === reportType.id}
                  className="w-full gap-2"
                >
                  {generatingReport === reportType.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      PDF Olusturuluyor...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" />
                      PDF Olustur ve Indir
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent reports */}
        <Card>
          <CardHeader>
            <CardTitle>Son Raporlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rapor Tipi</TableHead>
                    <TableHead>Rapor Adi</TableHead>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead className="text-right">Islem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.type}</TableCell>
                      <TableCell>{report.name}</TableCell>
                      <TableCell>
                        {new Date(report.date).toLocaleDateString('tr-TR')}
                      </TableCell>
                      <TableCell>
                        {report.status === 'completed' && (
                          <Badge variant="default">Tamamlandi</Badge>
                        )}
                        {report.status === 'processing' && (
                          <Badge variant="secondary">Isleniyor</Badge>
                        )}
                        {report.status === 'failed' && (
                          <Badge variant="destructive">Basarisiz</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {report.status === 'completed' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadReport(report)}
                            className="gap-2"
                          >
                            <Download className="h-4 w-4" />
                            PDF Indir
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Report statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Toplam Rapor</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reports.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Bu Ay</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reports.filter((r) => {
                  const reportDate = new Date(r.date)
                  const now = new Date()
                  return (
                    reportDate.getMonth() === now.getMonth() &&
                    reportDate.getFullYear() === now.getFullYear()
                  )
                }).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">En Cok Kullanilan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">Calisan Raporu</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Son Rapor</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                {reports.length > 0
                  ? new Date(reports[0].date).toLocaleDateString('tr-TR')
                  : '-'}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
