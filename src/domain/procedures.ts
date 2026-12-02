/** Costo de un trámite tal como figura en el TUPA. */
export type ProcedureFee =
  | { readonly kind: 'amount'; readonly soles: number }
  | { readonly kind: 'free' }
  | { readonly kind: 'unspecified' }

/** Cambio que una norma posterior al TUPA dispone sobre el trámite (vigencia aún por verificar). */
export type ProcedureAmendment = 'removed' | 'modified'

/** Procedimiento o servicio del Texto Único de Procedimientos Administrativos (TUPA). */
export interface Procedure {
  readonly code: string
  readonly name: string
  readonly kind: 'Procedimiento' | 'Servicio'
  readonly topic: string
  readonly description: string
  readonly requirements: readonly string[]
  readonly fee: ProcedureFee
  /** Plazo de atención en días hábiles; `undefined` si el TUPA no lo indica. */
  readonly termDays: number | undefined
  /** Calificación del procedimiento, por ejemplo «Aprobación automática». */
  readonly approval: string
  /** Unidad orgánica que lo aprueba. */
  readonly office: string
  /** Página del TUPA publicado donde está la ficha. */
  readonly page: number
  readonly amendment: ProcedureAmendment | undefined
}

/** Fuente de los trámites. Se carga una vez: son datos publicados, no cambian durante la sesión. */
export interface ProcedureCatalog {
  load(): Promise<readonly Procedure[]>
}
