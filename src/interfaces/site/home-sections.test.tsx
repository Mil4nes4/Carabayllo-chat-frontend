import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

import { dayBar, directionsUrl, OFFICES } from './offices'

function renderAt(path: string) {
  window.history.replaceState(null, '', path)
  const environment = createTestEnvironment()
  render(<App services={environment.services} />)
}

const [palace, stadium] = OFFICES
if (!palace || !stadium) throw new Error('faltan sedes')
const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes)

describe('home without the highlights strip', () => {
  it('goes from the lit paragraph to the topics without the strip or the houses band', () => {
    renderAt('/')
    expect(screen.queryByRole('region', { name: 'Qué ofrece el asistente' })).toBeNull()
    expect(document.querySelector('.highlight-demo, .houses-scroll')).toBeNull()
    expect(screen.getByRole('heading', { name: 'O explora los trámites por tema' })).toBeVisible()
  })
})

describe('before you go', () => {
  it('keeps its three links as plain cards and flips the validity states on demand', async () => {
    renderAt('/')
    const section = screen.getByRole('region', { name: 'Antes de ir a la Municipalidad' })
    const cards = section.querySelectorAll('.guide-card')
    expect(cards).toHaveLength(3)
    expect([...cards].map((card) => card.querySelector('.guide-where')?.textContent)).toEqual([
      'En tu casa',
      'Con el asistente',
      'En la Municipalidad',
    ])
    expect(within(section).getByRole('link', { name: 'Cómo usar el asistente' })).toHaveAttribute(
      'href',
      '/como-usar',
    )
    expect(within(section).getByRole('link', { name: 'Vigencia de las normas' })).toHaveAttribute(
      'href',
      '/vigencia',
    )
    expect(within(section).getByRole('link', { name: 'Sedes y horarios' })).toHaveAttribute(
      'href',
      '/sedes',
    )
    // Sin la línea de tiempo ni las casitas de antes.
    expect(section.querySelector('.route-track, .route-town, .route-pin')).toBeNull()

    const repealed = within(section).getByRole('button', { name: 'Derogada' })
    expect(repealed).toHaveAccessibleDescription('Ya no está en vigor: el asistente no la usa.')
    expect(repealed).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(repealed)
    expect(repealed).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(within(section).getByRole('button', { name: 'Vigente' }))
    expect(repealed).toHaveAttribute('aria-pressed', 'false')

    expect(
      within(section).getByRole('img', { name: /^Hoy, .+ Ahora son las \d\d:\d\d\.$/ }),
    ).toBeInTheDocument()
  })
})

describe('day bar', () => {
  it('places the opening band and the current time between 06:00 and 20:00', () => {
    const tuesday = dayBar(palace, at(1, 13))
    expect(tuesday.range).toEqual([480, 1050])
    expect(tuesday.band?.[0]).toBeCloseTo(120 / 840)
    expect(tuesday.now).toBeCloseTo(420 / 840)
    expect(tuesday.inView).toBe(true)
    expect(dayBar(stadium, at(6, 10)).band).toBeUndefined()
    expect(dayBar(palace, at(1, 22)).inView).toBe(false)
  })

  it('offers directions only for offices with a known address', () => {
    const bare = { id: palace.id, name: palace.name, schedule: [], openingMinutes: {} }
    expect(directionsUrl(bare)).toBeUndefined()
    expect(directionsUrl({ ...bare, address: 'Av. Ejemplo 123, Lima' })).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=Av.%20Ejemplo%20123%2C%20Lima',
    )
    expect(directionsUrl(palace)).toContain('T%C3%BApac+Amaru+1733')
    expect(directionsUrl(stadium)).toContain('Estadio+Ricardo+Palma')
  })
})

describe('offices page extras', () => {
  it('marks today in each schedule and copies the phone and e-mail', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: at(1, 10) })
    try {
      renderAt('/sedes')
    } finally {
      vi.useRealTimers()
    }
    const today = document.querySelectorAll('.office-row[data-today]')
    expect(today).toHaveLength(2)
    expect(today[0]).toHaveTextContent('Lunes a viernes')
    expect(
      screen.getAllByRole('img', { name: /^Hoy, martes, atiende de 08:00 a 17:30/ }),
    ).toHaveLength(2)
    const directions = screen.getAllByRole('link', { name: /Cómo llegar/ })
    expect(directions).toHaveLength(2)
    expect(directions[0]).toHaveAccessibleName(/Palacio Municipal/)
    expect(screen.getByText('Av. Túpac Amaru 1733, Carabayllo, Lima')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Mesa de partes virtual/ })).toHaveAttribute(
      'href',
      'https://web.municarabayllo.gob.pe/servicios/mesadepartesvirtual',
    )

    expect(screen.getByRole('link', { name: /717-0500/ })).toHaveAttribute(
      'href',
      'tel:+5117170500',
    )
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    await user.click(screen.getByRole('button', { name: 'Copiar correo' }))
    expect(writeText).toHaveBeenCalledWith('mesadepartesvirtual@municarabayllo.gob.pe')
    expect(await screen.findByText('Correo copiado')).toHaveAttribute('aria-live', 'polite')
    // El correo solo se corta antes de la arroba o del dominio.
    const mail = screen.getByRole('link', { name: /correo de mesa de partes/ })
    expect(mail.querySelectorAll('wbr')).toHaveLength(2)
  })
})
