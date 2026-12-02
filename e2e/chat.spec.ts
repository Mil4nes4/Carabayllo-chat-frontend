import { expect, test } from '@playwright/test'

const API = 'http://localhost:8000'

function sse(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

test.beforeEach(async ({ page }) => {
  await page.route(`${API}/query/stream`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body:
        sse('delta', { text: 'Debes presentar ' }) +
        sse('delta', { text: 'tu **DNI**.' }) +
        sse('complete', {
          answer: 'Debes presentar tu **DNI**.',
          sources: [{ document: 'TUPA_2024.pdf', page: 12 }],
          conversation_id: 'c1',
          message_id: 'm1',
          conversation_token: 'tok',
        }),
    }),
  )
})

test('asks a question and shows the answer with its source', async ({ page }) => {
  await page.goto('/chat')

  await page.getByLabel('Escribe tu consulta').fill('¿Qué documentos necesito?')
  await page.getByRole('button', { name: 'Enviar consulta' }).click()

  const log = page.getByRole('log', { name: 'Conversación' })
  await expect(log.getByText('¿Qué documentos necesito?')).toBeVisible()
  await expect(log.locator('strong', { hasText: 'DNI' })).toBeVisible()
  await expect(log.getByText('TUPA 2024, pág. 12')).toBeVisible()
  await expect(
    page.getByRole('button', { name: '¿Qué documentos necesito?', exact: true }),
  ).toBeVisible()
})

test('shows a clear error when the service is unavailable', async ({ page }) => {
  await page.unroute(`${API}/query/stream`)
  await page.route(`${API}/query/stream`, (route) =>
    route.fulfill({ status: 503, json: { detail: 'no disponible' } }),
  )
  await page.goto('/chat')

  await page.getByLabel('Escribe tu consulta').fill('Hola')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('alert')).toContainText('no está disponible')
})

test('keeps long code and links inside the message on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const answer = [
    'Ejemplo:',
    '',
    '```',
    'x'.repeat(400),
    '```',
    '',
    'https://ejemplo.pe/' + 'a'.repeat(200),
  ].join('\n')
  await page.unroute(`${API}/query/stream`)
  await page.route(`${API}/query/stream`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body:
        sse('delta', { text: answer }) +
        sse('complete', {
          answer,
          sources: [],
          conversation_id: 'c2',
          message_id: 'm2',
          conversation_token: 'tok',
        }),
    }),
  )
  await page.goto('/chat')

  await page.getByLabel('Escribe tu consulta').fill('Muéstrame un ejemplo')
  await page.keyboard.press('Enter')

  const log = page.getByRole('log', { name: 'Conversación' })
  await expect(log.getByText('Ejemplo:')).toBeVisible()
  // Nada debe sobresalir de la pantalla salvo el contenido de los bloques de código, que tienen su propio scroll.
  const offenders = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return Array.from(document.querySelectorAll('[role=log] *'))
      .filter((el) => !el.closest('pre') && el.getBoundingClientRect().right > width + 1)
      .map((el) => el.tagName)
  })
  expect(offenders).toEqual([])
  const pageOverflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(pageOverflows).toBe(false)
})

test('moves focus into the history drawer on a phone and returns it on close', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/chat')

  const menu = page.getByRole('button', { name: 'Abrir historial' })
  await menu.click()
  await expect(page.getByRole('button', { name: 'Cerrar historial' })).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})
