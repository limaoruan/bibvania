import { test, expect } from '@playwright/test'

// URL pública da BibVânia Online (base). O BibMaker troca este valor pela URL
// GitHub Pages confirmada para cada biblioteca derivada.
const SITE_URL = 'https://limaoruan.github.io/bibvania/'

test('Site abre o catálogo e consulta os livros no Supabase', async ({ page }) => {
  const leituraLivros = page.waitForResponse(response =>
    response.request().method() === 'GET' &&
    response.url().includes('/rest/v1/livros?select=')
  )

  const respostaPagina = await page.goto(SITE_URL, {
    waitUntil: 'domcontentloaded',
  })
  expect(respostaPagina?.status()).toBe(200)

  const respostaSupabase = await leituraLivros
  expect(respostaSupabase.status()).toBe(200)
})
