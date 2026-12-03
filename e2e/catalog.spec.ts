import { expect, test, type Page } from '@playwright/test'

/** Espera a que termine la transición de la lista (mientras dura, la página no recibe clics). */
async function listSettled(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-vt', /.+/)
}

/** Elige tema, orden, filtro y búsqueda en el catálogo. */
async function setUpCatalog(page: Page) {
  await page.goto('/tramites')
  await page
    .getByRole('group', { name: 'Filtrar por tema' })
    .getByRole('button', { name: /^Negocios y publicidad/ })
    .click()
  await listSettled(page)
  await page.getByLabel('Ordenar').selectOption('cheapest')
  await listSettled(page)
  await page.getByLabel('Ocultar eliminados por la Ord. 535').click()
  await listSettled(page)
  await expect(page.getByLabel('Ocultar eliminados por la Ord. 535')).toBeChecked()
  await page.getByRole('searchbox', { name: 'Buscar trámite' }).fill('licencia')
  await expect(page).toHaveURL(
    /\/tramites\?tema=Negocios\+y\+publicidad&buscar=licencia&orden=menor-costo&ocultar=eliminados$/,
  )
}

async function expectCatalogKept(page: Page) {
  await expect(page.getByRole('searchbox', { name: 'Buscar trámite' })).toHaveValue('licencia')
  await expect(page.getByLabel('Ordenar')).toHaveValue('cheapest')
  await expect(page.getByLabel('Ocultar eliminados por la Ord. 535')).toBeChecked()
  await expect(
    page
      .getByRole('group', { name: 'Filtrar por tema' })
      .getByRole('button', { name: /^Negocios y publicidad/ }),
  ).toHaveAttribute('aria-pressed', 'true')
}

test('keeps the catalog filters after opening a procedure and going back', async ({ page }) => {
  await setUpCatalog(page)
  const url = page.url()

  await page.getByRole('link', { name: /Costo/ }).first().click()
  await expect(page).toHaveURL(/\/tramites\/[A-Za-z0-9-]+$/)
  await page.goBack()

  await expect(page).toHaveURL(url)
  await expectCatalogKept(page)
})

test('returns to the same catalog view with the link of the procedure page', async ({ page }) => {
  await setUpCatalog(page)
  const url = page.url()

  await page.getByRole('link', { name: /Costo/ }).first().click()
  await page
    .getByRole('navigation', { name: 'Ruta' })
    .getByRole('link', { name: 'Trámites' })
    .click()

  await expect(page).toHaveURL(url)
  await expectCatalogKept(page)
})
