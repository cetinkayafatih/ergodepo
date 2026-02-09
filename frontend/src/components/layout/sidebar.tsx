'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/app-store'
import {
  LayoutDashboard,
  Activity,
  Package,
  Link as LinkIcon,
  Users,
  FileText,
  BarChart3,
  Map,
  Route,
  GitBranch,
  ClipboardCheck,
  Gauge,
  Warehouse,
  ChevronDown,
  ChevronRight,
  PersonStanding,
  Repeat,
  ArrowRightLeft,
  Radar,
  Layers,
  Hand,
  ScanLine,
  Boxes,
  Timer,
} from 'lucide-react'
import { useState } from 'react'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  label: string
  icon: React.ComponentType<{ className?: string }>
  items: NavItem[]
}

const navigation: (NavItem | NavGroup)[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Ergonomi',
    icon: Activity,
    items: [
      { label: 'REBA Degerlendirme', href: '/ergonomics/reba', icon: ClipboardCheck },
      { label: 'RULA Degerlendirme', href: '/ergonomics/rula', icon: Gauge },
      { label: 'NIOSH Kaldirma', href: '/ergonomics/niosh', icon: BarChart3 },
      { label: 'OWAS Postuur', href: '/ergonomics/owas', icon: PersonStanding },
      { label: 'OCRA Tekrarli Hareket', href: '/ergonomics/ocra', icon: Repeat },
      { label: 'Strain Index (JSI)', href: '/ergonomics/strain-index', icon: Hand },
      { label: 'QEC Hizli Kontrol', href: '/ergonomics/qec', icon: ScanLine },
      { label: 'Snook Tablolari', href: '/ergonomics/snook', icon: ArrowRightLeft },
      { label: 'Yontem Karsilastirma', href: '/ergonomics/comparison', icon: Radar },
    ],
  },
  {
    label: 'Depo Yonetimi',
    icon: Package,
    items: [
      { label: 'Depo Yerlesimi', href: '/warehouse/layout', icon: Map },
      { label: 'ABC Analizi', href: '/warehouse/abc', icon: BarChart3 },
      { label: 'Siparis Toplama', href: '/warehouse/picking', icon: Route },
      { label: 'Spagetti Diyagrami', href: '/warehouse/spaghetti', icon: GitBranch },
      { label: 'Slotting Optimizasyonu', href: '/warehouse/slotting', icon: Layers },
      { label: 'Siparis Harmanlama', href: '/warehouse/batching', icon: Boxes },
      { label: 'Verimlilik', href: '/warehouse/throughput', icon: Timer },
    ],
  },
  { label: 'Entegrasyon', href: '/integration', icon: LinkIcon },
  { label: 'Calisanlar', href: '/workers', icon: Users },
  { label: 'Raporlar', href: '/reports', icon: FileText },
]

function isNavGroup(item: NavItem | NavGroup): item is NavGroup {
  return 'items' in item
}

function NavGroupComponent({ group }: { group: NavGroup }) {
  const pathname = usePathname()
  const isActive = group.items.some((item) => pathname.startsWith(item.href))
  const [isOpen, setIsOpen] = useState(isActive)
  const Icon = group.icon

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="flex-1 text-left">{group.label}</span>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="ml-4 mt-1 space-y-1 border-l pl-3">
          {group.items.map((item) => (
            <NavItemComponent key={item.href} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

function NavItemComponent({ item }: { item: NavItem }) {
  const pathname = usePathname()
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
        isActive
          ? 'bg-primary/10 font-medium text-primary'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{item.label}</span>
    </Link>
  )
}

export function Sidebar() {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen)

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r bg-card transition-transform duration-300',
        !sidebarOpen && '-translate-x-full lg:translate-x-0 lg:w-16'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-4">
        <Warehouse className="h-7 w-7 text-primary" />
        {sidebarOpen && (
          <div>
            <h1 className="text-lg font-bold text-foreground">ErgoDepo</h1>
            <p className="text-[10px] text-muted-foreground">Ergonomi & Depo Yonetimi</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navigation.map((item) =>
          isNavGroup(item) ? (
            <NavGroupComponent key={item.label} group={item} />
          ) : (
            <NavItemComponent key={item.href} item={item} />
          )
        )}
      </nav>

      {/* Footer */}
      <div className="border-t p-3">
        <p className="text-xs text-muted-foreground text-center">
          {sidebarOpen ? 'ErgoDepo v1.0' : 'v1'}
        </p>
      </div>
    </aside>
  )
}
