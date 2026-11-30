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
  await page.goto('/')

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
  await page.goto('/')

  await page.getByLabel('Escribe tu consulta').fill('Hola')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('alert')).toContainText('no está disponible')
})
