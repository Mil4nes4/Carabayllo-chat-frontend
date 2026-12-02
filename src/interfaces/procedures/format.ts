import type { Procedure } from '@/domain'

const soles = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Monto en soles con dos decimales, por ejemplo «S/ 1,627.90». */
export function formatSoles(amount: number): string {
  return `S/ ${soles.format(amount)}`
}

export function formatFee(procedure: Procedure): string {
  switch (procedure.fee.kind) {
    case 'amount':
      return `S/ ${soles.format(procedure.fee.soles)}`
    case 'free':
      return 'Gratuito'
    case 'unspecified':
      return 'No indica'
  }
}

export function formatTerm(procedure: Procedure): string {
  if (procedure.termDays !== undefined) {
    return procedure.termDays === 1 ? '1 día hábil' : `${String(procedure.termDays)} días hábiles`
  }
  return procedure.approval === 'Aprobación automática' ? 'Inmediato' : 'No indica'
}

/** Recorta descripciones largas en el último punto, para que la ficha no abrume. */
export function summarize(description: string, max = 415): string {
  if (description.length < max) return description
  const end = description.lastIndexOf('. ', max)
  return end > 120 ? description.slice(0, end + 1) : `${description.slice(0, max - 15).trimEnd()}…`
}

/** Texto plano de la lista para llevar (para copiar o imprimir). */
export function checklistText(procedure: Procedure): string {
  const lines = procedure.requirements.map(
    (requirement, i) => `[ ] ${String(i + 1)}. ${requirement}`,
  )
  return [
    procedure.name,
    `Costo: ${formatFee(procedure)} · Plazo: ${formatTerm(procedure)}`,
    '',
    'Llevar:',
    ...(lines.length > 0 ? lines : ['(El TUPA no indica requisitos para este trámite.)']),
    '',
    `Fuente: TUPA 2024 (Ordenanza 505-2024/MDC), pág. ${String(procedure.page)}`,
  ].join('\n')
}

export const AMENDMENT_LABEL = {
  removed: 'La Ord. 535 lo elimina',
  modified: 'Modificado por la Ord. 535',
} as const
