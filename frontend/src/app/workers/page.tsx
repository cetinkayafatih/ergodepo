'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import { Plus, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { RiskLevel } from '@/types/database'

interface Worker {
  id: string
  name: string
  position: string
  department: string
  workstation: string
  riskStatus: RiskLevel
  lastAssessment: string
  // Anthropometry fields for NIOSH calculations
  heightCm: number          // Boy (cm)
  shoulderHeightCm: number  // Omuz yuksekligi (cm)
  knuckleHeightCm: number   // Yumruk yuksekligi (cm)
}

interface Assessment {
  date: string
  type: string
  score: number
  riskLevel: RiskLevel
}

const DEMO_WORKERS: Worker[] = [
  {
    id: '1',
    name: 'Ahmet Yilmaz',
    position: 'Dikisci',
    department: 'Uretim',
    workstation: 'Dikis Hatti 1',
    riskStatus: 'medium',
    lastAssessment: '2024-02-01',
    heightCm: 178,
    shoulderHeightCm: 148,
    knuckleHeightCm: 72,
  },
  {
    id: '2',
    name: 'Ayse Kaya',
    position: 'Paketci',
    department: 'Paketleme',
    workstation: 'Paketleme Alani A',
    riskStatus: 'low',
    lastAssessment: '2024-01-28',
    heightCm: 162,
    shoulderHeightCm: 134,
    knuckleHeightCm: 66,
  },
  {
    id: '3',
    name: 'Mehmet Demir',
    position: 'Depocu',
    department: 'Depo',
    workstation: 'Depo Rafları',
    riskStatus: 'high',
    lastAssessment: '2024-02-05',
    heightCm: 182,
    shoulderHeightCm: 152,
    knuckleHeightCm: 74,
  },
  {
    id: '4',
    name: 'Fatma Ozturk',
    position: 'Overlokcu',
    department: 'Uretim',
    workstation: 'Overlok Hatti',
    riskStatus: 'medium',
    lastAssessment: '2024-01-30',
    heightCm: 158,
    shoulderHeightCm: 130,
    knuckleHeightCm: 64,
  },
  {
    id: '5',
    name: 'Ali Celik',
    position: 'Kalite Kontrolcu',
    department: 'Kalite',
    workstation: 'Kalite Masasi',
    riskStatus: 'low',
    lastAssessment: '2024-02-03',
    heightCm: 175,
    shoulderHeightCm: 145,
    knuckleHeightCm: 71,
  },
  {
    id: '6',
    name: 'Zeynep Arslan',
    position: 'Makine Operatoru',
    department: 'Uretim',
    workstation: 'Örme Makinesi 2',
    riskStatus: 'high',
    lastAssessment: '2024-02-06',
    heightCm: 165,
    shoulderHeightCm: 136,
    knuckleHeightCm: 67,
  },
  {
    id: '7',
    name: 'Hasan Koc',
    position: 'Ambar Gorevlisi',
    department: 'Depo',
    workstation: 'Malzeme Deposu',
    riskStatus: 'medium',
    lastAssessment: '2024-01-25',
    heightCm: 172,
    shoulderHeightCm: 142,
    knuckleHeightCm: 70,
  },
  {
    id: '8',
    name: 'Elif Yildiz',
    position: 'Paketleme Operatoru',
    department: 'Paketleme',
    workstation: 'Paketleme Alani B',
    riskStatus: 'low',
    lastAssessment: '2024-02-04',
    heightCm: 160,
    shoulderHeightCm: 132,
    knuckleHeightCm: 65,
  },
]

const DEMO_ASSESSMENTS: Record<string, Assessment[]> = {
  '1': [
    { date: '2024-02-01', type: 'RULA', score: 5, riskLevel: 'medium' },
    { date: '2024-01-15', type: 'RULA', score: 6, riskLevel: 'high' },
    { date: '2023-12-20', type: 'RULA', score: 4, riskLevel: 'medium' },
  ],
  '3': [
    { date: '2024-02-05', type: 'NIOSH', score: 2.5, riskLevel: 'high' },
    { date: '2024-01-20', type: 'NIOSH', score: 2.8, riskLevel: 'high' },
    { date: '2024-01-05', type: 'NIOSH', score: 2.2, riskLevel: 'high' },
  ],
}

const WORKSTATIONS = [
  'Dikis Hatti 1',
  'Dikis Hatti 2',
  'Overlok Hatti',
  'Paketleme Alani A',
  'Paketleme Alani B',
  'Depo Rafları',
  'Malzeme Deposu',
  'Kalite Masasi',
  'Örme Makinesi 1',
  'Örme Makinesi 2',
]

const RISK_COLORS: Record<RiskLevel, string> = {
  negligible: 'bg-green-100 text-green-800',
  low: 'bg-lime-100 text-lime-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  very_high: 'bg-red-100 text-red-800',
}

const RISK_LABELS: Record<RiskLevel, string> = {
  negligible: 'Ihmal Edilebilir',
  low: 'Dusuk',
  medium: 'Orta',
  high: 'Yuksek',
  very_high: 'Cok Yuksek',
}

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>(DEMO_WORKERS)
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newWorker, setNewWorker] = useState({
    name: '',
    position: '',
    department: '',
    workstation: '',
    heightCm: 170,
    shoulderHeightCm: 140,
    knuckleHeightCm: 70,
  })

  const addWorker = () => {
    if (!newWorker.name || !newWorker.position || !newWorker.department) return

    const worker: Worker = {
      id: Date.now().toString(),
      ...newWorker,
      riskStatus: 'low',
      lastAssessment: new Date().toISOString().split('T')[0],
    }

    setWorkers([...workers, worker])
    setNewWorker({
      name: '',
      position: '',
      department: '',
      workstation: '',
      heightCm: 170,
      shoulderHeightCm: 140,
      knuckleHeightCm: 70,
    })
    setDialogOpen(false)
  }

  const workerAssessments = selectedWorker ? DEMO_ASSESSMENTS[selectedWorker.id] || [] : []

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Calisanlar</h1>
            <p className="text-muted-foreground mt-1">
              Calisan bilgileri ve ergonomik degerlendirmeler
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Yeni Calisan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Yeni Calisan Ekle</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Ad Soyad</Label>
                  <Input
                    id="name"
                    value={newWorker.name}
                    onChange={(e) => setNewWorker({ ...newWorker, name: e.target.value })}
                    placeholder="Calisan adi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Pozisyon</Label>
                  <Input
                    id="position"
                    value={newWorker.position}
                    onChange={(e) => setNewWorker({ ...newWorker, position: e.target.value })}
                    placeholder="Gorev unvani"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Departman</Label>
                  <Input
                    id="department"
                    value={newWorker.department}
                    onChange={(e) => setNewWorker({ ...newWorker, department: e.target.value })}
                    placeholder="Departman adi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workstation">Is Istasyonu</Label>
                  <Select
                    value={newWorker.workstation}
                    onValueChange={(value) => setNewWorker({ ...newWorker, workstation: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Secin" />
                    </SelectTrigger>
                    <SelectContent>
                      {WORKSTATIONS.map((ws) => (
                        <SelectItem key={ws} value={ws}>
                          {ws}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Boy (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={newWorker.heightCm}
                    onChange={(e) => setNewWorker({ ...newWorker, heightCm: Number(e.target.value) })}
                    placeholder="170"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shoulderHeight">Omuz Yuksekligi (cm)</Label>
                  <Input
                    id="shoulderHeight"
                    type="number"
                    value={newWorker.shoulderHeightCm}
                    onChange={(e) => setNewWorker({ ...newWorker, shoulderHeightCm: Number(e.target.value) })}
                    placeholder="140"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="knuckleHeight">Yumruk Yuksekligi (cm)</Label>
                  <Input
                    id="knuckleHeight"
                    type="number"
                    value={newWorker.knuckleHeightCm}
                    onChange={(e) => setNewWorker({ ...newWorker, knuckleHeightCm: Number(e.target.value) })}
                    placeholder="70"
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Bu degerler NIOSH kaldirma analizinde kullanilir
                </div>
                <Button onClick={addWorker} className="w-full">
                  Ekle
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Toplam Calisan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Dusuk Risk</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {workers.filter((w) => w.riskStatus === 'low' || w.riskStatus === 'negligible').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Orta Risk</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {workers.filter((w) => w.riskStatus === 'medium').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Yuksek Risk</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {workers.filter((w) => w.riskStatus === 'high' || w.riskStatus === 'very_high').length}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Workers table */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Calisan Listesi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ad</TableHead>
                        <TableHead>Pozisyon</TableHead>
                        <TableHead>Departman</TableHead>
                        <TableHead>Is Istasyonu</TableHead>
                        <TableHead>Boy (cm)</TableHead>
                        <TableHead>Risk Durumu</TableHead>
                        <TableHead>Son Degerlendirme</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {workers.map((worker) => (
                        <TableRow
                          key={worker.id}
                          className="cursor-pointer hover:bg-muted"
                          onClick={() => setSelectedWorker(worker)}
                        >
                          <TableCell className="font-medium">{worker.name}</TableCell>
                          <TableCell>{worker.position}</TableCell>
                          <TableCell>{worker.department}</TableCell>
                          <TableCell>{worker.workstation}</TableCell>
                          <TableCell>{worker.heightCm}</TableCell>
                          <TableCell>
                            <Badge className={RISK_COLORS[worker.riskStatus]}>
                              {RISK_LABELS[worker.riskStatus]}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(worker.lastAssessment).toLocaleDateString('tr-TR')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Worker details */}
          <div>
            {selectedWorker ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{selectedWorker.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Pozisyon</div>
                      <div className="font-medium">{selectedWorker.position}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Departman</div>
                      <div className="font-medium">{selectedWorker.department}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Is Istasyonu</div>
                      <div className="font-medium">{selectedWorker.workstation}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Risk Durumu</div>
                      <Badge className={RISK_COLORS[selectedWorker.riskStatus]}>
                        {RISK_LABELS[selectedWorker.riskStatus]}
                      </Badge>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="text-sm font-medium mb-2">Antropometri</div>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Boy:</span>
                          <span className="font-medium">{selectedWorker.heightCm} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Omuz Yuksekligi:</span>
                          <span className="font-medium">{selectedWorker.shoulderHeightCm} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Yumruk Yuksekligi:</span>
                          <span className="font-medium">{selectedWorker.knuckleHeightCm} cm</span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        NIOSH dikey mesafe (V) hesaplamasi icin kullanilir
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Degerlendirme Gecmisi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {workerAssessments.length > 0 ? (
                      <div className="space-y-3">
                        {workerAssessments.map((assessment, idx) => (
                          <div key={idx} className="flex items-start justify-between p-3 border rounded-lg">
                            <div>
                              <div className="font-medium">{assessment.type}</div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(assessment.date).toLocaleDateString('tr-TR')}
                              </div>
                              <div className="text-sm mt-1">
                                Skor: <span className="font-semibold">{assessment.score}</span>
                              </div>
                            </div>
                            <Badge className={RISK_COLORS[assessment.riskLevel]}>
                              {RISK_LABELS[assessment.riskLevel]}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-muted-foreground">
                        Henuz degerlendirme yapilmamis
                      </div>
                    )}
                  </CardContent>
                </Card>

                {workerAssessments.length > 1 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Risk Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-center gap-2 py-4">
                        {workerAssessments[0].score < workerAssessments[1].score ? (
                          <>
                            <TrendingDown className="h-8 w-8 text-green-600" />
                            <div className="text-green-600 font-semibold">Iyilesiyor</div>
                          </>
                        ) : workerAssessments[0].score > workerAssessments[1].score ? (
                          <>
                            <TrendingUp className="h-8 w-8 text-red-600" />
                            <div className="text-red-600 font-semibold">Kotulesiyor</div>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-8 w-8 text-yellow-600" />
                            <div className="text-yellow-600 font-semibold">Degisiklik Yok</div>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground py-12">
                    Detaylari gormek icin bir calisan secin
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
