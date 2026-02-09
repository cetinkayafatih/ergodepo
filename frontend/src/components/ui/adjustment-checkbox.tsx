'use client'

import { cn } from '@/lib/utils'

interface AdjustmentCheckboxProps {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  modifier: string
  className?: string
}

export function AdjustmentCheckbox({
  label,
  description,
  checked,
  onChange,
  modifier,
  className,
}: AdjustmentCheckboxProps) {
  return (
    <label
      className={cn(
        'flex items-center gap-3 rounded-lg border p-2.5 cursor-pointer transition-colors',
        checked
          ? 'border-primary bg-primary/5 ring-1 ring-primary'
          : 'hover:bg-muted/50',
        className
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
      />
      <div className="flex-1">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
      </div>
      <div
        className={cn(
          'shrink-0 rounded px-1.5 py-0.5 text-xs font-bold',
          checked
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground'
        )}
      >
        {modifier}
      </div>
    </label>
  )
}
