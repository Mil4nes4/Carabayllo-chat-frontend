import type { Source } from '@/domain'
import { formatDocumentName } from '@/interfaces/chat/format-document-name'

import { Chip } from './ui/Chip'

/** Fuentes numeradas en el mismo orden que las citas [1], [2]… del texto de la respuesta. */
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
              <span aria-hidden="true" className="text-brand font-medium">
                [{index + 1}]
              </span>
              <span className="truncate">
                <span className="sr-only">Fuente {index + 1}: </span>
                {formatDocumentName(source.document)}, pág. {source.page}
              </span>
            </Chip>
          </li>
        ))}
      </ul>
    </section>
  )
}
