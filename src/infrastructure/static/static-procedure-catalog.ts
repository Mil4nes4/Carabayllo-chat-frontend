import { z } from 'zod'

import type { Procedure, ProcedureCatalog, ProcedureFee } from '@/domain'

/**
 * Registro tal como se extrajo de las fichas del TUPA 2024 (Ordenanza 505-2024/MDC), con la
 * marca de la Ordenanza 535-2026/MDC cruzada por código.
 */
const recordSchema = z.object({
  codigo: z.string().min(1),
  nombre: z.string().min(1),
  tipo: z.enum(['Procedimiento', 'Servicio']),
  tema: z.string().min(1),
  descripcion: z.string(),
  requisitos: z.array(z.string()),
  /** Monto en soles con punto decimal; `null` si es gratuito o no lo indica. */
  monto: z.string().nullable(),
  gratuito: z.boolean(),
  plazo: z.number().int().nonnegative().nullable(),
  calificacion: z.string(),
  unidad: z.string(),
  pagina: z.number().int().positive(),
  ord535: z.enum(['eliminado', 'modificado']).nullable(),
})

export type ProcedureRecord = z.infer<typeof recordSchema>

const ACRONYMS = [
  'ITSE',
  'EPE',
  'DNI',
  'RUC',
  'SUNARP',
  'FUE',
  'FUHU',
  'TUPA',
  'MTC',
  'CAP',
  'CIP',
  'HR',
  'PU',
  'UIT',
  'RNE',
  'SUT',
  'BFH',
  'OU',
  'RASA',
  'CISA',
  'ECSE',
]
const PROPER_NOUNS: Record<string, string> = { carabayllo: 'Carabayllo', perú: 'Perú' }

function upperRatio(text: string): number {
  const letters = text.match(/\p{L}/gu)?.length ?? 0
  const upper = text.match(/\p{Lu}/gu)?.length ?? 0
  return letters === 0 ? 0 : upper / letters
}

/**
 * Muchas fichas del TUPA titulan en mayúsculas sostenidas. Se pasan a tipo oración conservando
 * siglas y nombres propios; los títulos ya escritos en tipo oración no se tocan.
 */
export function toSentenceCase(text: string): string {
  const open = text.indexOf('(')
  if (open > 20 && upperRatio(text.slice(0, open)) >= 0.6) {
    return `${toSentenceCase(text.slice(0, open).trim())} ${text.slice(open)}`
  }
  if (upperRatio(text) < 0.6) return text

  let result = text.toLocaleLowerCase('es').replace(/^\p{L}/u, (c) => c.toLocaleUpperCase('es'))
  for (const acronym of ACRONYMS) {
    result = result.replace(new RegExp(`\\b${acronym.toLowerCase()}\\b`, 'gu'), acronym)
  }
  for (const [lower, proper] of Object.entries(PROPER_NOUNS)) {
    result = result.replace(new RegExp(`(?<!\\p{L})${lower}(?!\\p{L})`, 'gu'), proper)
  }
  return result
}

const MINOR_WORDS = new Set(['de', 'del', 'y', 'la', 'el', 'los', 'las', 'en'])
const OFFICE_FIXES: readonly (readonly [RegExp, string])[] = [
  [/^Sub Gerencia/, 'Subgerencia'],
  [/Comercializacion/, 'Comercialización'],
  [/Gestion/, 'Gestión'],
  [/Fiscalizacion/, 'Fiscalización'],
]

/** «SUB GERENCIA DE TRANSPORTE» → «Subgerencia de Transporte». */
export function toTitleCase(text: string): string {
  let result = text
    .toLocaleLowerCase('es')
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      index > 0 && MINOR_WORDS.has(word)
        ? word
        : word.charAt(0).toLocaleUpperCase('es') + word.slice(1),
    )
    .join(' ')
  for (const [pattern, fix] of OFFICE_FIXES) result = result.replace(pattern, fix)
  return result
}

function toFee(record: ProcedureRecord): ProcedureFee {
  if (record.monto) return { kind: 'amount', soles: Number.parseFloat(record.monto) }
  return record.gratuito ? { kind: 'free' } : { kind: 'unspecified' }
}

export function toProcedure(record: ProcedureRecord): Procedure {
  return {
    code: record.codigo,
    name: toSentenceCase(record.nombre.trim()),
    kind: record.tipo,
    topic: record.tema,
    description: record.descripcion.trim(),
    requirements: record.requisitos.map((requirement) => requirement.trim()).filter(Boolean),
    fee: toFee(record),
    termDays: record.plazo ?? undefined,
    approval: record.calificacion,
    office: toTitleCase(record.unidad),
    page: record.pagina,
    amendment:
      record.ord535 === 'eliminado'
        ? 'removed'
        : record.ord535 === 'modificado'
          ? 'modified'
          : undefined,
  }
}

type Loader = () => Promise<unknown>

// Los datos pesan unos 650 kB: se descargan aparte, solo cuando una pantalla los necesita.
const loadBundledData: Loader = () =>
  import('./tupa-2024.json').then((module) => module.default as unknown)

/** Catálogo de trámites empaquetado con la aplicación (no depende del backend). */
export class StaticProcedureCatalog implements ProcedureCatalog {
  private readonly loader: Loader

  constructor(loader: Loader = loadBundledData) {
    this.loader = loader
  }

  async load(): Promise<readonly Procedure[]> {
    const records = z.array(recordSchema).parse(await this.loader())
    return records.map(toProcedure)
  }
}
