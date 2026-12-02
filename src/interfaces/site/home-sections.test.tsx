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

describe('home demos', () => {
  it('reads the number of procedures only once in the strip', async () => {
    renderAt('/')
    const strip = screen.getByRole('region', { name: 'Qué ofrece el asistente' })
    const heading = await within(strip).findByRole('heading', { name: /trámites del TUPA 2024/ })
    expect(heading.textContent).toMatch(/^\d+ trámites del TUPA 2024$/)
    // Las demostraciones son decorativas.
    for (const demo of strip.querySelectorAll('.highlight-demo')) {
      expect(demo).toHaveAttribute('aria-hidden', 'true')
    }
    expect(within(strip).getByRole('link', { name: /Ver las fuentes oficiales/ })).toBeVisible()
    expect(within(strip).getByRole('link', { name: /Explorar el catálogo/ })).toBeVisible()
  })
})

describe('before you go route', () => {
  it('links the three stops and flips the validity stamps on demand', async () => {
    renderAt('/')
    const section = screen.getByRole('region', { name: 'Antes de ir a la Municipalidad' })
    const stops = within(section)
      .getAllByRole('listitem')
      .filter((item) => {
        return item.classList.contains('route-stop')
      })
    expect(stops.map((stop) => stop.querySelector('.route-where')?.textContent)).toEqual([
      'Parada 1: En tu casa',
      'Parada 2: Con el asistente',
      'Parada 3: En la Municipalidad',
    ])
    expect(within(section).getByRole('link', { name: 'Sedes y horarios' })).toHaveAttribute(
      'href',
      '/sedes',
    )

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
