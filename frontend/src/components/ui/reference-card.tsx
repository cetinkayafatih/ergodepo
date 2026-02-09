import { BookOpen } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StructuredReference {
  authors: string
  year: number
  title: string
  journal: string
  volume: string
  pages: string
}

export type Reference = StructuredReference | string

interface ReferenceCardProps {
  title?: string
  references: Reference[]
}

export function ReferenceCard({ title, references }: ReferenceCardProps) {
  return (
    <Card className="border-dashed">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          {title || 'Bilimsel Kaynaklar'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {references.map((ref, idx) => (
            <p key={idx} className="text-xs text-muted-foreground leading-relaxed">
              {typeof ref === 'string'
                ? ref
                : `${ref.authors} (${ref.year}). ${ref.title}. ${ref.journal}, ${ref.volume}, ${ref.pages}.`}
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
