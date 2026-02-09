'use client'

import { useState } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ReferenceCard } from '@/components/ui/reference-card'
import { RISK_LEVELS, type RiskLevel } from '@/types/database'
import {
  calculateNIOSH,
  calculateCompositeLI,
  type NIOSHInput,
  type NIOSHTask,
  type NIOSHPointParams,
  type LiftDuration,
  type CouplingQuality,
  COUPLING_QUALITY_OPTIONS,
  DURATION_OPTIONS,
} from '@/lib/ergonomics/niosh-calculator'
import { GaugeChart, GAUGE_CONFIGS } from '@/components/ergonomics/gauge-chart'
import { StatisticalAnalysisPanel, type AnalysisParamDef } from '@/components/statistics/statistical-analysis-panel'
import { RotateCcw, Save, Calculator, AlertTriangle, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

const initialOrigin: NIOSHPointParams = {
  horizontalDistance: 30,
  verticalHeight: 75,
  asymmetryAngle: 0,
}

const initialDestination: NIOSHPointParams = {
  horizontalDistance: 30,
  verticalHeight: 120,
  asymmetryAngle: 0,
}

const initialInput: NIOSHInput = {
  loadWeight: 10,
  origin: initialOrigin,
  destination: initialDestination,
  frequency: 1,
  duration: 'short',
  couplingQuality: 'good',
}

export default function NIOSHPage() {
  const [input, setInput] = useState<NIOSHInput>(initialInput)
  const [result, setResult] = useState<ReturnType<typeof calculateNIOSH> | null>(null)

  // Multi-task state
  const [tasks, setTasks] = useState<NIOSHTask[]>([])
  const [cliResult, setCLIResult] = useState<ReturnType<typeof calculateCompositeLI> | null>(null)
  const [newTaskInput, setNewTaskInput] = useState<NIOSHInput>(initialInput)
  const [newTaskName, setNewTaskName] = useState('')

  const updateOrigin = (field: keyof NIOSHPointParams, value: number) => {
    setInput((prev) => ({
      ...prev,
      origin: { ...prev.origin, [field]: value },
    }))
  }

  const updateDestination = (field: keyof NIOSHPointParams, value: number) => {
    setInput((prev) => ({
      ...prev,
      destination: { ...prev.destination, [field]: value },
    }))
  }

  const updateShared = (field: 'loadWeight' | 'frequency' | 'duration' | 'couplingQuality', value: number | string) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const handleCalculate = () => {
    const res = calculateNIOSH(input)
    setResult(res)
    toast.success(`NIOSH hesaplandi - LI: ${res.controllingLI}`)
  }

  const handleReset = () => {
    setInput(initialInput)
    setResult(null)
  }

  const handleSave = () => {
    if (!result) return
    toast.success('Degerlendirme kaydedildi')
  }

  const handleAddTask = () => {
    if (!newTaskName.trim()) {
      toast.error('Gorev adi bos olamaz')
      return
    }
    const newTask: NIOSHTask = {
      id: `task-${Date.now()}`,
      taskName: newTaskName,
      input: newTaskInput,
    }
    setTasks((prev) => [...prev, newTask])
    setNewTaskName('')
    setNewTaskInput(initialInput)
    toast.success('Gorev eklendi')
  }

  const handleRemoveTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    toast.success('Gorev silindi')
  }

  const handleCalculateCLI = () => {
    if (tasks.length === 0) {
      toast.error('En az bir gorev ekleyin')
      return
    }
    const res = calculateCompositeLI(tasks)
    setCLIResult(res)
    toast.success(`CLI hesaplandi: ${res.CLI}`)
  }

  const handleResetCLI = () => {
    setTasks([])
    setCLIResult(null)
    setNewTaskName('')
    setNewTaskInput(initialInput)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">NIOSH Kaldirma Denklemi</h2>
            <p className="text-muted-foreground">
              Kaldirma islerinde risk degerlendirmesi ve Composite Lifting Index
            </p>
          </div>
        </div>

        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="single">Tekli Gorev</TabsTrigger>
            <TabsTrigger value="multi">Coklu Gorev (CLI)</TabsTrigger>
          </TabsList>

          {/* SINGLE TASK TAB */}
          <TabsContent value="single" className="space-y-6">
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Sifirla
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Left Column: Inputs */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Kaldirma Parametreleri</CardTitle>
                  <CardDescription>Baslangic ve hedef nokta bilgileri</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Origin Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-blue-500" />
                      <h4 className="font-semibold text-sm">Baslangic (Origin)</h4>
                    </div>
                    <div className="pl-4 space-y-3 border-l-2 border-blue-200">
                      <div className="space-y-2">
                        <Label htmlFor="origin-h">Yatay Mesafe (cm)</Label>
                        <Input
                          id="origin-h"
                          type="number"
                          min="25"
                          max="63"
                          step="1"
                          value={input.origin.horizontalDistance}
                          onChange={(e) => updateOrigin('horizontalDistance', parseFloat(e.target.value) || 25)}
                        />
                        <p className="text-xs text-muted-foreground">Elle tutulan noktadan vucut merkezine mesafe (25-63 cm)</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="origin-v">Dikey Yukseklik (cm)</Label>
                        <Input
                          id="origin-v"
                          type="number"
                          min="0"
                          max="175"
                          step="1"
                          value={input.origin.verticalHeight}
                          onChange={(e) => updateOrigin('verticalHeight', parseFloat(e.target.value) || 0)}
                        />
                        <p className="text-xs text-muted-foreground">Yerden yukseklik (0-175 cm, ideal: 75 cm)</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="origin-a">Asimetri Acisi (derece)</Label>
                        <Input
                          id="origin-a"
                          type="number"
                          min="0"
                          max="135"
                          step="1"
                          value={input.origin.asymmetryAngle}
                          onChange={(e) => updateOrigin('asymmetryAngle', parseFloat(e.target.value) || 0)}
                        />
                        <p className="text-xs text-muted-foreground">Vucut donme acisi (0-135 derece)</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Destination Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500" />
                      <h4 className="font-semibold text-sm">Hedef (Destination)</h4>
                    </div>
                    <div className="pl-4 space-y-3 border-l-2 border-green-200">
                      <div className="space-y-2">
                        <Label htmlFor="dest-h">Yatay Mesafe (cm)</Label>
                        <Input
                          id="dest-h"
                          type="number"
                          min="25"
                          max="63"
                          step="1"
                          value={input.destination.horizontalDistance}
                          onChange={(e) => updateDestination('horizontalDistance', parseFloat(e.target.value) || 25)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="dest-v">Dikey Yukseklik (cm)</Label>
                        <Input
                          id="dest-v"
                          type="number"
                          min="0"
                          max="175"
                          step="1"
                          value={input.destination.verticalHeight}
                          onChange={(e) => updateDestination('verticalHeight', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="dest-a">Asimetri Acisi (derece)</Label>
                        <Input
                          id="dest-a"
                          type="number"
                          min="0"
                          max="135"
                          step="1"
                          value={input.destination.asymmetryAngle}
                          onChange={(e) => updateDestination('asymmetryAngle', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Shared Parameters */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm">Ortak Parametreler</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="loadWeight">Yuk Agirligi (kg)</Label>
                        <Input
                          id="loadWeight"
                          type="number"
                          min="0"
                          step="0.1"
                          value={input.loadWeight}
                          onChange={(e) => updateShared('loadWeight', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="frequency">Kaldirma Frekansi (kaldirma/dakika)</Label>
                        <Input
                          id="frequency"
                          type="number"
                          min="0"
                          max="15"
                          step="0.1"
                          value={input.frequency}
                          onChange={(e) => updateShared('frequency', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="duration">Sure Kategorisi</Label>
                        <Select
                          value={input.duration}
                          onValueChange={(value) => updateShared('duration', value as LiftDuration)}
                        >
                          <SelectTrigger id="duration">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {DURATION_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <div className="flex flex-col">
                                  <span>{opt.label}</span>
                                  <span className="text-xs text-muted-foreground">{opt.description}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="couplingQuality">Kavrama Kalitesi</Label>
                        <Select
                          value={input.couplingQuality}
                          onValueChange={(value) => updateShared('couplingQuality', value as CouplingQuality)}
                        >
                          <SelectTrigger id="couplingQuality">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {COUPLING_QUALITY_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <div className="flex flex-col">
                                  <span>{opt.label}</span>
                                  <span className="text-xs text-muted-foreground">{opt.description}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Right Column: Results */}
              <div className="space-y-6">
                <Button className="w-full" size="lg" onClick={handleCalculate}>
                  <Calculator className="mr-2 h-5 w-5" />
                  Hesapla
                </Button>

                {result && (
                  <Card className="border-2" style={{ borderColor: RISK_LEVELS[result.riskLevelKey as RiskLevel]?.color }}>
                    <CardHeader>
                      <CardTitle className="text-lg">Hesaplama Sonuclari</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Controlling Point Badge */}
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm text-muted-foreground">Kontrol Noktasi:</span>
                        <Badge variant={result.controllingPoint === 'origin' ? 'default' : 'secondary'}>
                          {result.controllingPoint === 'origin' ? 'Baslangic' : 'Hedef'}
                        </Badge>
                      </div>

                      {/* Controlling RWL */}
                      <div className="rounded-lg bg-muted p-4 text-center">
                        <div className="text-sm text-muted-foreground">Kontrol RWL</div>
                        <div className="text-3xl font-bold">{result.controllingRWL.toFixed(2)} kg</div>
                      </div>

                      <Separator />

                      {/* Controlling LI */}
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-2">Kaldirma Indeksi (LI)</div>
                        <div
                          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white"
                          style={{ backgroundColor: RISK_LEVELS[result.riskLevelKey as RiskLevel]?.color }}
                        >
                          {result.controllingLI.toFixed(2)}
                        </div>
                        <div className="mt-2">
                          <Badge
                            className={RISK_LEVELS[result.riskLevelKey as RiskLevel]?.bgColor}
                            variant="secondary"
                          >
                            {result.riskLevel}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <GaugeChart
                          value={result.controllingLI}
                          maxValue={GAUGE_CONFIGS.NIOSH.maxValue}
                          title="Kaldirma Indeksi"
                          ranges={GAUGE_CONFIGS.NIOSH.ranges}
                        />
                      </div>

                      <Separator />

                      {/* Comparison Table */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Baslangic vs Hedef</div>
                        <div className="rounded-md border">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b bg-muted/50">
                                <th className="p-2 text-left">Nokta</th>
                                <th className="p-2 text-right">RWL (kg)</th>
                                <th className="p-2 text-right">LI</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="border-b">
                                <td className="p-2 flex items-center gap-2">
                                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                                  Baslangic
                                </td>
                                <td className="p-2 text-right font-mono">{result.origin.RWL.toFixed(2)}</td>
                                <td className="p-2 text-right font-mono font-bold">{result.origin.LI.toFixed(2)}</td>
                              </tr>
                              <tr>
                                <td className="p-2 flex items-center gap-2">
                                  <div className="h-2 w-2 rounded-full bg-green-500" />
                                  Hedef
                                </td>
                                <td className="p-2 text-right font-mono">{result.destination.RWL.toFixed(2)}</td>
                                <td className="p-2 text-right font-mono font-bold">{result.destination.LI.toFixed(2)}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <Separator />

                      {/* Recommendation */}
                      <div className="rounded-lg bg-muted/50 p-3">
                        <div className="text-sm font-medium mb-1">Oneri</div>
                        <p className="text-sm text-muted-foreground">{result.recommendation}</p>
                      </div>

                      <Separator />

                      {/* Multipliers for Controlling Point */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium">
                          Carpan Degerleri ({result.controllingPoint === 'origin' ? 'Baslangic' : 'Hedef'})
                        </div>
                        <div className="space-y-2">
                          {(result.controllingPoint === 'origin' ? result.origin : result.destination).multiplierDetails.map((detail, idx) => (
                            <div
                              key={idx}
                              className={`rounded-md border p-3 text-sm ${
                                detail.warning ? 'border-orange-300 bg-orange-50/50' : 'border-border'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    {detail.warning && (
                                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                                    )}
                                    <span className="font-medium">{detail.name}</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-1">{detail.formula}</div>
                                </div>
                                <div className="text-right">
                                  <div className={`font-bold ${detail.warning ? 'text-orange-600' : ''}`}>
                                    {detail.value.toFixed(3)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          RWL = 23 kg × HM × VM × DM × AM × FM × CM
                        </p>
                      </div>

                      <Separator />

                      <Button className="w-full" variant="outline" onClick={handleSave}>
                        <Save className="mr-2 h-4 w-4" />
                        Kaydet
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {result && (
              <StatisticalAnalysisPanel
                params={[
                  { name: 'Yuk Agirligi (kg)', baseValue: input.loadWeight, min: 1, max: 50 },
                  { name: 'Yatay Mesafe - Baslangic (cm)', baseValue: input.origin.horizontalDistance, min: 25, max: 63 },
                  { name: 'Dikey Yukseklik - Baslangic (cm)', baseValue: input.origin.verticalHeight, min: 0, max: 175 },
                  { name: 'Asimetri Acisi - Baslangic', baseValue: input.origin.asymmetryAngle, min: 0, max: 135 },
                  { name: 'Kaldirma Frekansi', baseValue: input.frequency, min: 0.2, max: 15 },
                ]}
                calculateFn={(values: number[]) => {
                  const r = calculateNIOSH({
                    ...input,
                    loadWeight: values[0],
                    origin: {
                      ...input.origin,
                      horizontalDistance: values[1],
                      verticalHeight: values[2],
                      asymmetryAngle: values[3],
                    },
                    frequency: values[4],
                  })
                  return r.controllingLI
                }}
                riskThresholds={[
                  { label: 'Guvenli', maxValue: 1.0 },
                  { label: 'Risk Artmis', maxValue: 2.0 },
                  { label: 'Yuksek Risk', maxValue: 3.0 },
                ]}
              />
            )}
          </TabsContent>

          {/* MULTI-TASK TAB (CLI) */}
          <TabsContent value="multi" className="space-y-6">
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleResetCLI}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Sifirla
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Left Column: Task Management */}
              <div className="space-y-6">
                {/* Add Task Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Gorev Ekle</CardTitle>
                    <CardDescription>Yeni kaldirma gorevi tanimla</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="taskName">Gorev Adi</Label>
                      <Input
                        id="taskName"
                        placeholder="ornek: Sandik yüklemesi"
                        value={newTaskName}
                        onChange={(e) => setNewTaskName(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="new-loadWeight">Yuk (kg)</Label>
                        <Input
                          id="new-loadWeight"
                          type="number"
                          min="0"
                          step="0.1"
                          value={newTaskInput.loadWeight}
                          onChange={(e) => setNewTaskInput((prev) => ({ ...prev, loadWeight: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="new-frequency">Frekans (/dk)</Label>
                        <Input
                          id="new-frequency"
                          type="number"
                          min="0"
                          max="15"
                          step="0.1"
                          value={newTaskInput.frequency}
                          onChange={(e) => setNewTaskInput((prev) => ({ ...prev, frequency: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-duration">Sure</Label>
                      <Select
                        value={newTaskInput.duration}
                        onValueChange={(value) => setNewTaskInput((prev) => ({ ...prev, duration: value as LiftDuration }))}
                      >
                        <SelectTrigger id="new-duration">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DURATION_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-coupling">Kavrama</Label>
                      <Select
                        value={newTaskInput.couplingQuality}
                        onValueChange={(value) => setNewTaskInput((prev) => ({ ...prev, couplingQuality: value as CouplingQuality }))}
                      >
                        <SelectTrigger id="new-coupling">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COUPLING_QUALITY_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button className="w-full" onClick={handleAddTask}>
                      <Plus className="mr-2 h-4 w-4" />
                      Gorev Ekle
                    </Button>
                  </CardContent>
                </Card>

                {/* Task List */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Gorevler ({tasks.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {tasks.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        Henuz gorev eklenmedi
                      </div>
                    ) : (
                      tasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{task.taskName}</div>
                            <div className="text-xs text-muted-foreground">
                              {task.input.loadWeight} kg · {task.input.frequency}/dk · {task.input.duration}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveTask(task.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: CLI Results */}
              <div className="space-y-6">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCalculateCLI}
                  disabled={tasks.length === 0}
                >
                  <Calculator className="mr-2 h-5 w-5" />
                  CLI Hesapla
                </Button>

                {cliResult && (
                  <Card className="border-2" style={{ borderColor: RISK_LEVELS[cliResult.riskLevelKey as RiskLevel]?.color }}>
                    <CardHeader>
                      <CardTitle className="text-lg">Composite Lifting Index</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* CLI Score */}
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-2">CLI Degeri</div>
                        <div
                          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-4xl font-bold text-white"
                          style={{ backgroundColor: RISK_LEVELS[cliResult.riskLevelKey as RiskLevel]?.color }}
                        >
                          {cliResult.CLI.toFixed(2)}
                        </div>
                        <div className="mt-3">
                          <Badge
                            className={RISK_LEVELS[cliResult.riskLevelKey as RiskLevel]?.bgColor}
                            variant="secondary"
                          >
                            {cliResult.riskLevel}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <GaugeChart
                          value={cliResult.CLI}
                          maxValue={GAUGE_CONFIGS.NIOSH.maxValue}
                          title="Composite LI"
                          ranges={GAUGE_CONFIGS.NIOSH.ranges}
                        />
                      </div>

                      <Separator />

                      {/* Formula */}
                      <div className="rounded-lg bg-muted/50 p-3">
                        <div className="text-xs font-mono text-center">
                          CLI = max(STLI<sub>i</sub>) + Σ(STLI<sub>j</sub> - FILI<sub>j</sub>)
                        </div>
                      </div>

                      <Separator />

                      {/* Per-Task Table */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Gorev Analizi</div>
                        <div className="rounded-md border overflow-hidden">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b bg-muted/50">
                                <th className="p-2 text-left">Gorev</th>
                                <th className="p-2 text-right">STLI</th>
                                <th className="p-2 text-right">FILI</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cliResult.tasks.map((task, idx) => (
                                <tr key={task.taskId} className={idx < cliResult.tasks.length - 1 ? 'border-b' : ''}>
                                  <td className="p-2">{task.taskName}</td>
                                  <td className="p-2 text-right font-mono font-bold">{task.STLI.toFixed(2)}</td>
                                  <td className="p-2 text-right font-mono">{task.FILI.toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          STLI: Single-Task LI, FILI: Frequency-Independent LI
                        </p>
                      </div>

                      <Separator />

                      {/* Recommendation */}
                      <div className="rounded-lg bg-muted/50 p-3">
                        <div className="text-sm font-medium mb-1">Oneri</div>
                        <p className="text-sm text-muted-foreground">{cliResult.recommendation}</p>
                      </div>

                      <Separator />

                      <Button className="w-full" variant="outline" onClick={() => toast.success('CLI sonuclari kaydedildi')}>
                        <Save className="mr-2 h-4 w-4" />
                        Kaydet
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Reference */}
        <ReferenceCard
          references={[
            {
              authors: 'Waters, T.R., Putz-Anderson, V. & Garg, A.',
              year: 1993,
              title: 'Revised NIOSH equation for the design and evaluation of manual lifting tasks',
              journal: 'Ergonomics',
              volume: '36(7)',
              pages: '749-776',
            },
          ]}
        />
      </div>
    </AppLayout>
  )
}
