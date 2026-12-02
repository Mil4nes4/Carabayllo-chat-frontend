import type { Procedure, ProcedureCatalog } from '@/domain'

export type ProcedureOrder = 'name' | 'cheapest' | 'priciest' | 'fastest'

export interface ProcedureQuery {
  readonly text?: string
  readonly topic?: string | undefined
  readonly hideRemoved?: boolean
  readonly order?: ProcedureOrder
}

export interface TopicSummary {
  readonly name: string
  readonly count: number
}

/** Orden de presentación de los temas; los que no figuran aquí van al final por nombre. */
export const TOPIC_ORDER: readonly string[] = [
  'Construcción',
  'Terrenos y predios',
  'Negocios y publicidad',
  'Transporte y mototaxis',
  'Seguridad en edificaciones',
  'Tributos',
  'Registro civil y documentos',
  'Organizaciones vecinales',
  'Otros',
]

/** Minúsculas y sin tildes, para buscar sin importar cómo se escriba. */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es').trim()
}

// Un solo comparador para todo el catálogo: localeCompare con idioma crea uno nuevo en cada
// comparación, y ordenar los 268 trámites hacía miles (se notaba al abrir el catálogo).
const collator = new Intl.Collator('es')

// Texto de búsqueda de cada trámite, normalizado una sola vez.
const haystacks = new WeakMap<Procedure, string>()

function haystackOf(procedure: Procedure): string {
  let text = haystacks.get(procedure)
  if (text === undefined) {
    text = normalizeText(procedure.name + ' ' + procedure.code + ' ' + procedure.topic)
    haystacks.set(procedure, text)
  }
  return text
}

function feeValue(procedure: Procedure): number {
  return procedure.fee.kind === 'amount' ? procedure.fee.soles : 0
}

/** Sin plazo indicado: inmediato si es de aprobación automática; si no, al final. */
function termValue(procedure: Procedure): number {
  if (procedure.termDays !== undefined) return procedure.termDays
  return procedure.approval === 'Aprobación automática' ? 0 : Number.POSITIVE_INFINITY
}

const COMPARATORS: Record<ProcedureOrder, (a: Procedure, b: Procedure) => number> = {
  name: (a, b) => collator.compare(a.name, b.name),
  cheapest: (a, b) => feeValue(a) - feeValue(b),
  priciest: (a, b) => feeValue(b) - feeValue(a),
  fastest: (a, b) => termValue(a) - termValue(b),
}

/**
 * Filtra por texto (todas las palabras, en nombre, código o tema), tema y trámites eliminados.
 * Con texto y orden por nombre se mantiene la relevancia: primero los que siguen vigentes.
 */
export function searchProcedures(
  procedures: readonly Procedure[],
  { text = '', topic, hideRemoved = false, order = 'name' }: ProcedureQuery = {},
): Procedure[] {
  const words = normalizeText(text).split(/\s+/).filter(Boolean)
  const result = procedures.filter((procedure) => {
    if (topic && procedure.topic !== topic) return false
    if (hideRemoved && procedure.amendment === 'removed') return false
    if (words.length === 0) return true
    const haystack = haystackOf(procedure)
    return words.every((word) => haystack.includes(word))
  })

  if (words.length > 0 && order === 'name') {
    const removed = (procedure: Procedure) => (procedure.amendment === 'removed' ? 1 : 0)
    return result.sort((a, b) => removed(a) - removed(b))
  }
  return result.sort(COMPARATORS[order])
}

export function summarizeTopics(procedures: readonly Procedure[]): TopicSummary[] {
  const counts = new Map<string, number>()
  for (const procedure of procedures) {
    counts.set(procedure.topic, (counts.get(procedure.topic) ?? 0) + 1)
  }
  const rank = (name: string) => {
    const index = TOPIC_ORDER.indexOf(name)
    return index === -1 ? TOPIC_ORDER.length : index
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => rank(a.name) - rank(b.name) || collator.compare(a.name, b.name))
}

/** Cifras de un conjunto de trámites (todo el TUPA o un tema), para la cabecera del catálogo. */
export interface CatalogFigures {
  readonly total: number
  readonly free: number
  /** Costo más bajo y más alto entre los que tienen monto; sin montos, `undefined`. */
  readonly minFee: number | undefined
  readonly maxFee: number | undefined
  /** Trámites que la Ordenanza 535 dispone eliminar. */
  readonly removed: number
}

export function catalogFigures(procedures: readonly Procedure[]): CatalogFigures {
  let free = 0
  let removed = 0
  let minFee: number | undefined
  let maxFee: number | undefined
  for (const procedure of procedures) {
    if (procedure.fee.kind === 'free') free++
    if (procedure.amendment === 'removed') removed++
    if (procedure.fee.kind === 'amount' && procedure.fee.soles > 0) {
      const { soles } = procedure.fee
      minFee = minFee === undefined ? soles : Math.min(minFee, soles)
      maxFee = maxFee === undefined ? soles : Math.max(maxFee, soles)
    }
  }
  return { total: procedures.length, free, minFee, maxFee, removed }
}

/** Primer trámite vigente que coincide con cada búsqueda, sin repetir. */
export function pickProcedures(
  procedures: readonly Procedure[],
  searches: readonly string[],
): Procedure[] {
  const picked = new Map<string, Procedure>()
  for (const search of searches) {
    const match = searchProcedures(procedures, { text: search, hideRemoved: true })[0]
    if (match && !picked.has(match.code)) picked.set(match.code, match)
  }
  return [...picked.values()]
}

/** Caso de uso: consultar el catálogo del TUPA. Los datos se cargan una sola vez. */
export class BrowseProcedures {
  private readonly catalog: ProcedureCatalog
  private pending: Promise<readonly Procedure[]> | undefined

  constructor(catalog: ProcedureCatalog) {
    this.catalog = catalog
  }

  all(): Promise<readonly Procedure[]> {
    this.pending ??= this.catalog.load().catch((error: unknown) => {
      // Si falla (por ejemplo, sin conexión), el siguiente intento vuelve a cargar.
      this.pending = undefined
      throw error
    })
    return this.pending
  }

  async find(code: string): Promise<Procedure | undefined> {
    return (await this.all()).find((procedure) => procedure.code === code)
  }
}
