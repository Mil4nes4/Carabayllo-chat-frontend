import { describe, expect, it } from 'vitest'

import tupa from '@/infrastructure/static/tupa-2024.json'
import { CHANGE_DEMO, SOURCE_DEMO } from '@/interfaces/site/home-demos'

// Las demostraciones de la portada copian datos del TUPA: esta prueba (fuera de las capas, por eso
// vive aquí) comprueba que sigan coincidiendo con las fichas.
interface TupaRecord {
  codigo: string
  nombre: string
  monto: string | null
  plazo: number | null
  pagina: number
  ord535: string | null
}

describe('home demos', () => {
  it('use the real data of the TUPA 2024 records', () => {
    const records = tupa as readonly TupaRecord[]
    const byCode = (code: string) => records.find((record) => record.codigo === code)

    const marriage = byCode(SOURCE_DEMO.code)
    expect(marriage?.nombre).toMatch(/^MATRIMONIO CIVIL$/i)
    expect(`S/ ${marriage?.monto ?? ''}`).toBe(SOURCE_DEMO.fee)
    expect(marriage?.pagina).toBe(SOURCE_DEMO.page)
    expect(`${String(marriage?.plazo)} días hábiles`).toBe(SOURCE_DEMO.term)

    const removed = byCode(CHANGE_DEMO.code)
    expect(removed?.ord535).toBe('eliminado')
    expect(`S/ ${removed?.monto ?? ''}`).toBe(CHANGE_DEMO.fee)
    expect(`${String(removed?.plazo)} días hábiles`).toBe(CHANGE_DEMO.term)
    expect(removed?.pagina).toBe(CHANGE_DEMO.page)
  })
})
