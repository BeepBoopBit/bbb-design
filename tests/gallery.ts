import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

// Each item lives in its section's page (Foundations, Components or Patterns). Tests find an
// example by name the way a person would: open its section, then search within it.
const catalog = readFileSync(new URL('../src/pages/Gallery/galleryItems.ts', import.meta.url), 'utf8')
const sectionByName = new Map([...catalog
  .matchAll(/id:\s*['"][^'"]+['"],?\s*name:\s*['"]([^'"]+)['"],?\s*category:\s*['"](foundations|components|patterns)['"]/g)]
  .map(match => [match[1], match[2]]))

export const sectionSearch = (page: Page) =>
  page.getByRole('searchbox', { name: /^Search (foundations|components|patterns)$/ })

/** Opens the section that holds `name` (unless already there) and searches it for `query`. */
export async function findExample(page: Page, query: string, name = query) {
  const section = sectionByName.get(name) ?? 'components'
  if (!new URL(page.url()).pathname.endsWith(`/${section}`)) await page.goto(`/${section}`)
  await sectionSearch(page).fill(query)
  return page.getByRole('article', { name, exact: true })
}
