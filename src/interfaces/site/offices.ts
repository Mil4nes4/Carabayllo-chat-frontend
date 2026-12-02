/** Sedes de atención según el TUPA 2024 (sección «Sedes y horarios de atención»). */
export interface OfficeHours {
  readonly label: string
  readonly hours: string
}

export interface Office {
  readonly id: 'palacio' | 'estadio'
  readonly name: string
  readonly schedule: readonly OfficeHours[]
  /** Minutos desde medianoche [apertura, cierre) por día (0 = domingo); sin entrada = cerrado. */
  readonly openingMinutes: Partial<Record<number, readonly [number, number]>>
}

const WEEKDAYS: Record<number, readonly [number, number]> = {
  1: [480, 1050],
  2: [480, 1050],
  3: [480, 1050],
  4: [480, 1050],
  5: [480, 1050],
}

export const OFFICES: readonly Office[] = [
  {
    id: 'palacio',
    name: 'Palacio Municipal',
    schedule: [
      { label: 'Lunes a viernes', hours: '08:00 – 17:30' },
      { label: 'Sábados', hours: '09:00 – 12:00' },
      { label: 'Domingos y feriados', hours: 'Cerrado' },
    ],
    openingMinutes: { ...WEEKDAYS, 6: [540, 720] },
  },
  {
    id: 'estadio',
    name: 'Estadio Ricardo Palma',
    schedule: [
      { label: 'Lunes a viernes', hours: '08:00 – 17:30' },
      { label: 'Sábados', hours: 'Cerrado' },
      { label: 'Domingos y feriados', hours: 'Cerrado' },
    ],
    openingMinutes: WEEKDAYS,
  },
]

export const VIRTUAL_DESK_URL = 'https://www.municarabayllo.gob.pe/mesaparte/registro.php'
export const PHONE = '(01) 717-0500'
export const DESK_EMAIL = 'mesadepartesvirtual@municarabayllo.gob.pe'

/** Abierto según la hora local del dispositivo. No contempla feriados. */
export function isOpen(office: Office, now: Date): boolean {
  const range = office.openingMinutes[now.getDay()]
  if (!range) return false
  const minutes = now.getHours() * 60 + now.getMinutes()
  return minutes >= range[0] && minutes < range[1]
}

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

function clock(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function lapse(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${String(m)} min`
  return m === 0 ? `${String(h)} h` : `${String(h)} h ${String(m)} min`
}

/**
 * Cuánto falta para el próximo cambio de estado, en palabras: «Cierra en 2 h 15 min», «Abre hoy a
 * las 09:00» o «Abre el lunes a las 08:00». No contempla feriados.
 */
export function nextChange(office: Office, now: Date): string | undefined {
  const minutes = now.getHours() * 60 + now.getMinutes()
  const today = now.getDay()
  const range = office.openingMinutes[today]
  if (range && minutes >= range[0] && minutes < range[1]) {
    return `Cierra en ${lapse(range[1] - minutes)}`
  }
  for (let ahead = 0; ahead < 8; ahead++) {
    const day = (today + ahead) % 7
    const next = office.openingMinutes[day]
    if (!next || (ahead === 0 && minutes >= next[0])) continue
    if (ahead === 0) return `Abre hoy a las ${clock(next[0])}`
    if (ahead === 1) return `Abre mañana a las ${clock(next[0])}`
    return `Abre el ${DAY_NAMES[day] ?? ''} a las ${clock(next[0])}`
  }
  return undefined
}
