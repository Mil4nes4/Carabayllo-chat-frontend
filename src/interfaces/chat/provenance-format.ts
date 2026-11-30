import type { Provenance } from '@/domain'

/** Fecha AAAA-MM-DD en español; se interpreta en UTC para que no cambie de día según la zona. */
export function formatProvenanceDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('es-PE', { dateStyle: 'long', timeZone: 'UTC' })
}

export function hasProvenanceDetails(provenance: Provenance | undefined): boolean {
  return provenance !== undefined && Object.values(provenance).some((value) => value !== null)
}
