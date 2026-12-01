import type { Provenance } from '@/domain'

/** Fecha AAAA-MM-DD en español; se interpreta en UTC para que no cambie de día según la zona. */
export function formatProvenanceDate(value: string | null): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null
  return date.toLocaleDateString('es-PE', { dateStyle: 'long', timeZone: 'UTC' })
}

export function hasProvenanceDetails(provenance: Provenance | undefined): boolean {
  return provenance !== undefined && Object.values(provenance).some((value) => value !== null)
}
