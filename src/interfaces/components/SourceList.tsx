import { FileText } from 'lucide-react'

import type { Source } from '@/domain'
import { formatDocumentName } from '@/interfaces/chat/format-document-name'

import { Chip } from './ui/Chip'

export function SourceList({ sources }: { sources: readonly Source[] }) {
  if (sources.length === 0) return null

  return (
    <section aria-label="Fuentes" className="mt-4">
      <ul className="flex flex-wrap gap-2">
        {sources.map((source, index) => (
          <li
            key={`${source.document}-${String(source.page)}-${String(index)}`}
            className="max-w-full"
          >
            <Chip>
              <FileText size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
              <span className="truncate">
                {formatDocumentName(source.document)}, pág. {source.page}
              </span>
            </Chip>
          </li>
        ))}
      </ul>
    </section>
  )
}
