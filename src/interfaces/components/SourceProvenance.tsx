import type { Provenance, ValidityStatus } from '@/domain'
import { formatDocumentName } from '@/interfaces/chat/format-document-name'
import type { SourceGroup } from '@/interfaces/chat/group-sources'
import { formatProvenanceDate, hasProvenanceDetails } from '@/interfaces/chat/provenance-format'

const VALIDITY_LABELS: Record<ValidityStatus, string> = {
  vigente: 'Vigente',
  no_verificado: 'Vigencia no verificada',
  desplazada: 'Desplazada por una norma posterior',
  derogada: 'Derogada',
}

const TREATMENT_LABELS: Record<string, string> = {
  'copiado sin cambios': 'Copia sin cambios del documento oficial',
  'regenerado desde texto': 'Texto regenerado a partir del documento oficial',
}

function normLabel(provenance: Provenance): string | null {
  const parts = [provenance.normType, provenance.normNumber].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : null
}

/** Origen de las fuentes citadas: quién emitió cada documento, cuándo y dónde verlo. */
export function SourceProvenanceList({ groups }: { groups: readonly SourceGroup[] }) {
  const entries = groups.filter(
    ({ provenance, statuses }) => hasProvenanceDetails(provenance) || statuses.size > 0,
  )
  if (entries.length === 0) return null

  return (
    <details className="text-ink-muted mt-3 text-xs">
      <summary className="hover:text-brand cursor-pointer select-none">
        Ver el origen de las fuentes
      </summary>
      <ol className="mt-2 space-y-2">
        {entries.map(({ document, citations, statuses, provenance }) => {
          if (!provenance) return null
          const norm = normLabel(provenance)
          const published = formatProvenanceDate(provenance.publishedAt)
          const retrieved = formatProvenanceDate(provenance.retrievedAt)
          const treatment = provenance.treatment
          const usesOcr = treatment !== null && /\bOCR\b/i.test(treatment)
          return (
            <li key={document}>
              <p className="text-ink font-medium">
                [{citations.join(', ')}] {formatDocumentName(document)}
              </p>
              <dl className="bg-sunken mt-1 space-y-0.5 rounded-lg p-3">
                {norm && <Detail label="Norma" value={norm} />}
                {provenance.issuingEntity && (
                  <Detail label="Emitida por" value={provenance.issuingEntity} />
                )}
                {published && <Detail label="Publicada el" value={published} />}
                {statuses.size > 0 && (
                  <Detail
                    label="Vigencia"
                    value={[...statuses].map((status) => VALIDITY_LABELS[status]).join(', ')}
                  />
                )}
                {retrieved && <Detail label="Consultada el" value={retrieved} />}
                {treatment && (
                  <Detail
                    label="Tratamiento"
                    value={
                      usesOcr
                        ? 'El texto se obtuvo por reconocimiento óptico (OCR) y puede contener errores en las cifras. Verifica los datos en el documento original.'
                        : (TREATMENT_LABELS[treatment] ?? treatment)
                    }
                  />
                )}
                {provenance.sourceUrl && (
                  <div className="flex gap-1">
                    <dt className="shrink-0">Fuente oficial</dt>
                    <dd className="min-w-0">
                      <a
                        href={provenance.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-brand break-all underline underline-offset-2"
                      >
                        Abrir documento en sitio externo
                        <span className="sr-only"> (se abre en una pestaña nueva)</span>
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1">
      <dt className="shrink-0">{label}</dt>
      <dd className="min-w-0">{value}</dd>
    </div>
  )
}
