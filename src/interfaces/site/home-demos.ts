/**
 * Datos de las mini demostraciones de la portada, copiados de las fichas del TUPA 2024
 * (`infrastructure/static/tupa-2024.json`; una prueba comprueba que sigan coincidiendo).
 */
export const SOURCE_DEMO = {
  code: 'PA14615374',
  name: 'Matrimonio civil',
  fee: 'S/ 264.60',
  term: '30 días hábiles',
  page: 494,
} as const

/** Trámite que la Ordenanza 535 dispone eliminar. */
export const CHANGE_DEMO = {
  code: 'PA1461990F',
  name: 'Ampliación de paraderos y/o zonas de trabajo',
  fee: 'S/ 98.40',
  term: '30 días hábiles',
  page: 540,
} as const

export const SEARCH_DEMO_QUERY = 'matrimonio'
