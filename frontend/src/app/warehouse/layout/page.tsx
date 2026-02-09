'use client'

import { useState, useRef, MouseEvent } from 'react'
import { AppLayout } from '@/components/layout/app-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { LayoutElement } from '@/types/database'
import { Trash2, Save, Plus, AlertTriangle } from 'lucide-react'

type ElementType = LayoutElement['type'] | 'door'
type CorridorType = 'forklift' | 'handcart' | 'pedestrian'
type ZoneType = 'storage' | 'picking' | 'packing' | 'shipping' | 'receiving' | null

interface ExtendedElement extends Omit<LayoutElement, 'type'> {
  type: ElementType
  corridorType?: CorridorType
  zone?: ZoneType
}

const ELEMENT_COLORS: Record<ElementType, string> = {
  rack: 'bg-blue-500',
  corridor: 'bg-gray-400',
  wall: 'bg-slate-700',
  packing_area: 'bg-green-500',
  receiving_area: 'bg-orange-500',
  door: 'bg-amber-500',
}

const ELEMENT_LABELS: Record<ElementType, string> = {
  rack: 'Raf',
  corridor: 'Koridor',
  wall: 'Duvar',
  packing_area: 'Paketleme Alani',
  receiving_area: 'Teslim Alma',
  door: 'Kapi',
}

const CORRIDOR_TYPE_LABELS: Record<CorridorType, string> = {
  forklift: 'Forklift Koridoru',
  handcart: 'El Arabasi Koridoru',
  pedestrian: 'Yaya Koridoru',
}

const CORRIDOR_MIN_WIDTHS: Record<CorridorType, number> = {
  forklift: 350,
  handcart: 180,
  pedestrian: 120,
}

const ZONE_LABELS: Record<NonNullable<ZoneType>, string> = {
  storage: 'Depolama',
  picking: 'Alma',
  packing: 'Paketleme',
  shipping: 'Sevkiyat',
  receiving: 'Kabul',
}

const ZONE_COLORS: Record<NonNullable<ZoneType>, string> = {
  storage: 'rgba(59, 130, 246, 0.2)', // Blue
  picking: 'rgba(34, 197, 94, 0.2)', // Green
  packing: 'rgba(234, 179, 8, 0.2)', // Yellow
  shipping: 'rgba(249, 115, 22, 0.2)', // Orange
  receiving: 'rgba(168, 85, 247, 0.2)', // Purple
}

// AABB overlap detection
function checkOverlap(a: ExtendedElement, b: ExtendedElement): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
         a.y < b.y + b.height && a.y + a.height > b.y
}

export default function WarehouseLayoutPage() {
  const [warehouseName, setWarehouseName] = useState('Ana Depo')
  const [warehouseWidth, setWarehouseWidth] = useState(1000)
  const [warehouseHeight, setWarehouseHeight] = useState(600)
  const [elements, setElements] = useState<ExtendedElement[]>([])
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null)
  const [occupancyRate, setOccupancyRate] = useState(75)
  const [zoneFilter, setZoneFilter] = useState<ZoneType | 'all'>('all')
  const canvasRef = useRef<HTMLDivElement>(null)

  // Calculate overlapping elements
  const getOverlappingElements = (element: ExtendedElement): string[] => {
    const overlapping: string[] = []
    for (const other of elements) {
      if (other.id !== element.id && checkOverlap(element, other)) {
        overlapping.push(other.id)
      }
    }
    return overlapping
  }

  const addElement = (type: ElementType) => {
    const newElement: ExtendedElement = {
      id: `${type}-${Date.now()}`,
      type: type,
      x: 100,
      y: 100,
      width: type === 'corridor' ? 150 : type === 'wall' ? 200 : type === 'door' ? 60 : 100,
      height: type === 'corridor' ? 50 : type === 'wall' ? 20 : type === 'door' ? 80 : 100,
      label: `${ELEMENT_LABELS[type]} ${elements.filter((e) => e.type === type).length + 1}`,
      corridorType: type === 'corridor' ? 'forklift' : undefined,
      zone: null,
    }
    setElements([...elements, newElement])
    setSelectedElement(newElement.id)
  }

  const updateElement = (id: string, updates: Partial<ExtendedElement>) => {
    setElements(elements.map((el) => (el.id === id ? { ...el, ...updates } : el)))
  }

  const deleteElement = (id: string) => {
    setElements(elements.filter((el) => el.id !== id))
    setSelectedElement(null)
  }

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>, elementId: string) => {
    e.stopPropagation()
    const element = elements.find((el) => el.id === elementId)
    if (!element) return

    const rect = e.currentTarget.getBoundingClientRect()
    setDragging({
      id: elementId,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    })
    setSelectedElement(elementId)
  }

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!dragging || !canvasRef.current) return

    const canvasRect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - canvasRect.left - dragging.offsetX
    const y = e.clientY - canvasRect.top - dragging.offsetY

    updateElement(dragging.id, {
      x: Math.max(0, Math.min(x, warehouseWidth - 50)),
      y: Math.max(0, Math.min(y, warehouseHeight - 50)),
    })
  }

  const handleMouseUp = () => {
    setDragging(null)
  }

  const handleCanvasClick = () => {
    setSelectedElement(null)
  }

  const handleSave = () => {
    console.log('Saving layout:', { warehouseName, warehouseWidth, warehouseHeight, elements })
    alert('Depo yerlesimi kaydedildi!')
  }

  const selected = elements.find((el) => el.id === selectedElement)

  // Check corridor width validation
  const isCorridorTooNarrow = (element: ExtendedElement): boolean => {
    if (element.type !== 'corridor' || !element.corridorType) return false
    const minWidth = CORRIDOR_MIN_WIDTHS[element.corridorType]
    return Math.min(element.width, element.height) < minWidth
  }

  // Calculate capacity metrics
  const totalArea = warehouseWidth * warehouseHeight
  const rackArea = elements
    .filter((el) => el.type === 'rack')
    .reduce((sum, el) => sum + el.width * el.height, 0)
  const corridorArea = elements
    .filter((el) => el.type === 'corridor')
    .reduce((sum, el) => sum + el.width * el.height, 0)
  const unusedArea = totalArea - rackArea - corridorArea
  const spaceEfficiency = totalArea > 0 ? (rackArea / totalArea) * 100 : 0
  const totalRackUnits = elements
    .filter((el) => el.type === 'rack')
    .reduce((sum, el) => sum + Math.floor(el.width / 20) * Math.floor(el.height / 20), 0)

  // Calculate zone areas
  const zoneAreas: Record<string, number> = {}
  for (const zone of Object.keys(ZONE_LABELS)) {
    zoneAreas[zone] = elements
      .filter((el) => el.zone === zone)
      .reduce((sum, el) => sum + el.width * el.height, 0)
  }

  // Filter elements by zone
  const filteredElements = zoneFilter === 'all'
    ? elements
    : elements.filter((el) => el.zone === zoneFilter)

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Depo Yerlesim Tasarimi</h1>
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Kaydet
          </Button>
        </div>

        {/* Toolbar */}
        <Card>
          <CardHeader>
            <CardTitle>Arac Cubugu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(ELEMENT_LABELS) as ElementType[]).map((type) => (
                <Button
                  key={type}
                  variant="outline"
                  onClick={() => addElement(type)}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  {ELEMENT_LABELS[type]}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Capacity Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Kapasite Ozeti</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Toplam Alan</Label>
                <div className="text-lg font-semibold">{(totalArea / 10000).toFixed(2)} m²</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Raf Alani</Label>
                <div className="text-lg font-semibold">{(rackArea / 10000).toFixed(2)} m²</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Koridor Alani</Label>
                <div className="text-lg font-semibold">{(corridorArea / 10000).toFixed(2)} m²</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Bos Alan</Label>
                <div className="text-lg font-semibold">{(unusedArea / 10000).toFixed(2)} m²</div>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <Label>Alan Verimliligi</Label>
                  <span className="font-semibold">{spaceEfficiency.toFixed(1)}%</span>
                </div>
                <Progress value={spaceEfficiency} className="h-2" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Toplam Raf Birimi</Label>
                <div className="text-lg font-semibold">{totalRackUnits}</div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <Label className="text-sm">Doluluk Orani</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={occupancyRate}
                    onChange={(e) => setOccupancyRate(Number(e.target.value))}
                    className="w-20 h-7 text-sm"
                  />
                </div>
                <Progress value={occupancyRate} className="h-2" />
              </div>
            </div>
            {/* Zone Areas */}
            {Object.keys(zoneAreas).some((zone) => zoneAreas[zone] > 0) && (
              <div className="mt-4 pt-4 border-t">
                <Label className="text-sm font-semibold mb-2 block">Bolge Alanlari</Label>
                <div className="space-y-2">
                  {Object.entries(zoneAreas)
                    .filter(([_, area]) => area > 0)
                    .map(([zone, area]) => (
                      <div key={zone} className="flex justify-between text-sm">
                        <span>{ZONE_LABELS[zone as NonNullable<ZoneType>]}</span>
                        <span className="font-medium">{(area / 10000).toFixed(2)} m²</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Canvas */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Depo Plani</CardTitle>
                <div className="flex items-center gap-2">
                  <Label className="text-sm">Bolge Filtresi:</Label>
                  <Select value={zoneFilter || 'all'} onValueChange={(value) => setZoneFilter(value as ZoneType | 'all')}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tum Bolgeler</SelectItem>
                      {Object.entries(ZONE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  ref={canvasRef}
                  className="relative border-2 border-border bg-muted/20 overflow-hidden cursor-crosshair"
                  style={{
                    width: '100%',
                    height: '600px',
                    backgroundImage: `
                      linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px',
                  }}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onClick={handleCanvasClick}
                >
                  {/* Render elements */}
                  {filteredElements.map((element) => {
                    const isOverlapping = getOverlappingElements(element).length > 0
                    const isTooNarrow = isCorridorTooNarrow(element)
                    const hasWarning = isOverlapping || isTooNarrow

                    return (
                      <div
                        key={element.id}
                        className={`absolute cursor-move border-2 transition-all ${
                          ELEMENT_COLORS[element.type]
                        } ${
                          selectedElement === element.id
                            ? 'border-black ring-2 ring-black'
                            : hasWarning
                            ? 'border-red-500 ring-2 ring-red-500'
                            : 'border-white/50'
                        }`}
                        style={{
                          left: `${element.x}px`,
                          top: `${element.y}px`,
                          width: `${element.width}px`,
                          height: `${element.height}px`,
                          backgroundColor: element.zone
                            ? ZONE_COLORS[element.zone]
                            : undefined,
                        }}
                        onMouseDown={(e) => handleMouseDown(e, element.id)}
                      >
                        <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-semibold p-1 text-center overflow-hidden">
                          {element.label}
                        </div>
                        {hasWarning && (
                          <AlertTriangle className="absolute top-1 right-1 h-4 w-4 text-red-500 bg-white rounded-full p-0.5" />
                        )}
                      </div>
                    )
                  })}

                  {/* Grid overlay info */}
                  <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-md text-xs shadow-md">
                    <div className="font-semibold">{warehouseName}</div>
                    <div className="text-muted-foreground">
                      {warehouseWidth} x {warehouseHeight} m
                    </div>
                  </div>

                  {/* Scale indicator */}
                  <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-md text-xs shadow-md">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1 bg-black"></div>
                      <span className="font-medium">1 birim = 1 metre</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Warehouse info */}
            <Card>
              <CardHeader>
                <CardTitle>Depo Bilgileri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="warehouse-name">Depo Adi</Label>
                  <Input
                    id="warehouse-name"
                    value={warehouseName}
                    onChange={(e) => setWarehouseName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warehouse-width">Genislik (m)</Label>
                  <Input
                    id="warehouse-width"
                    type="number"
                    value={warehouseWidth}
                    onChange={(e) => setWarehouseWidth(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warehouse-height">Yukseklik (m)</Label>
                  <Input
                    id="warehouse-height"
                    type="number"
                    value={warehouseHeight}
                    onChange={(e) => setWarehouseHeight(Number(e.target.value))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Element properties */}
            {selected && (
              <Card>
                <CardHeader>
                  <CardTitle>Eleman Ozellikleri</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Tip</Label>
                    <Badge>{ELEMENT_LABELS[selected.type]}</Badge>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="element-label">Etiket</Label>
                    <Input
                      id="element-label"
                      value={selected.label || ''}
                      onChange={(e) => updateElement(selected.id, { label: e.target.value })}
                    />
                  </div>

                  {/* Zone assignment */}
                  <div className="space-y-2">
                    <Label htmlFor="element-zone">Bolge</Label>
                    <Select
                      value={selected.zone || 'none'}
                      onValueChange={(value) =>
                        updateElement(selected.id, { zone: value === 'none' ? null : (value as ZoneType) })
                      }
                    >
                      <SelectTrigger id="element-zone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Bolge Yok</SelectItem>
                        {Object.entries(ZONE_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Corridor type */}
                  {selected.type === 'corridor' && (
                    <div className="space-y-2">
                      <Label htmlFor="corridor-type">Koridor Tipi</Label>
                      <Select
                        value={selected.corridorType || 'forklift'}
                        onValueChange={(value) =>
                          updateElement(selected.id, { corridorType: value as CorridorType })
                        }
                      >
                        <SelectTrigger id="corridor-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(CORRIDOR_TYPE_LABELS).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isCorridorTooNarrow(selected) && (
                        <Badge variant="destructive" className="w-full justify-center">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Cok Dar! Min: {CORRIDOR_MIN_WIDTHS[selected.corridorType!] / 100}m
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="element-x">X</Label>
                      <Input
                        id="element-x"
                        type="number"
                        value={Math.round(selected.x)}
                        onChange={(e) => updateElement(selected.id, { x: Number(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="element-y">Y</Label>
                      <Input
                        id="element-y"
                        type="number"
                        value={Math.round(selected.y)}
                        onChange={(e) => updateElement(selected.id, { y: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="element-width">Genislik</Label>
                      <Input
                        id="element-width"
                        type="number"
                        value={Math.round(selected.width)}
                        onChange={(e) =>
                          updateElement(selected.id, { width: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="element-height">Yukseklik</Label>
                      <Input
                        id="element-height"
                        type="number"
                        value={Math.round(selected.height)}
                        onChange={(e) =>
                          updateElement(selected.id, { height: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>

                  {/* Overlap warning */}
                  {getOverlappingElements(selected).length > 0 && (
                    <Badge variant="destructive" className="w-full justify-center">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Cakisma tespit edildi!
                    </Badge>
                  )}

                  <Button
                    variant="destructive"
                    className="w-full gap-2"
                    onClick={() => deleteElement(selected.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Sil
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Element count */}
            <Card>
              <CardHeader>
                <CardTitle>Eleman Sayisi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {(Object.keys(ELEMENT_LABELS) as ElementType[]).map((type) => {
                    const count = elements.filter((el) => el.type === type).length
                    return (
                      <div key={type} className="flex justify-between">
                        <span>{ELEMENT_LABELS[type]}</span>
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
