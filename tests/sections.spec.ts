import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// The sidebar lists each section's groups. An item missing from sections.ts would vanish from
// the navigation, so every catalog item must sit in exactly one group of its own section.
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const catalog = new Map([...read('../src/pages/Gallery/galleryItems.ts')
  .matchAll(/id:\s*['"]([^'"]+)['"],?\s*name:\s*['"][^'"]+['"],?\s*category:\s*['"](foundations|components|patterns)['"]/g)]
  .map(match => [match[1], match[2]]))
const sectionsSource = read('../src/pages/Gallery/sections.ts')
const assigned: [string, string][] = []
for (const [, section, body] of sectionsSource.matchAll(/^  (foundations|components|patterns): \{([\s\S]*?)^  \},/gm)) {
  for (const [, items] of body.matchAll(/items: \[([^\]]*)\]/g)) {
    for (const [, id] of items.matchAll(/'([^']+)'/g)) assigned.push([id, section])
  }
}

test('every gallery item belongs to exactly one group of its own section', () => {
  expect(catalog.size).toBeGreaterThan(100)
  const ids = assigned.map(([id]) => id)
  expect(ids.filter((id, index) => ids.indexOf(id) !== index), 'items listed twice').toEqual([])
  expect([...catalog.keys()].filter(id => !ids.includes(id)), 'items in no group').toEqual([])
  expect(assigned.filter(([id]) => !catalog.has(id)).map(([id]) => id), 'unknown ids').toEqual([])
  expect(assigned.filter(([id, section]) => catalog.get(id) !== section), 'items in the wrong section').toEqual([])
})

test('the top bar lists sections and the sidebar lists the current section', async ({ page }) => {
  await page.goto('/')
  const top = page.getByRole('navigation', { name: 'Site navigation' })
  await expect(top.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page')
  await top.getByRole('link', { name: 'Patterns', exact: true }).click()
  await expect(page).toHaveURL(/\/patterns$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Patterns')
  const sidebar = page.getByRole('navigation', { name: 'Section navigation' })
  await expect(sidebar.getByText('Flows', { exact: true })).toBeVisible()
  await expect(sidebar.getByRole('link', { name: 'Button', exact: true })).toHaveCount(0)
  await top.getByRole('link', { name: 'Components', exact: true }).click()
  await sidebar.getByRole('link', { name: 'Select', exact: true }).click()
  await expect(page).toHaveURL(/\/components\/select$/)
  await expect(top.getByRole('link', { name: 'Components', exact: true })).toHaveAttribute('aria-current', 'location')
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Inputs & forms')
  await top.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('the icon rail opens a group’s pages beside it and older gallery links resolve to their section', async ({ page }) => {
  await page.goto('/components')
  await page.locator('.gallery-sidebar').getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  const feedback = page.getByRole('navigation', { name: 'Section navigation' }).getByRole('button', { name: 'Feedback', exact: true })
  await feedback.click()
  const flyout = page.getByRole('menu', { name: 'Feedback' })
  const first = flyout.getByRole('menuitem').first()
  const name = (await first.textContent())!.trim()
  const box = (await flyout.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual((await feedback.boundingBox())!.x + (await feedback.boundingBox())!.width)
  await first.click()
  await expect(flyout).toBeHidden()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  await expect(feedback).toHaveAttribute('data-current', 'true')
  await page.locator('.gallery-sidebar').getByRole('button', { name: 'Expand sidebar', exact: true }).click()
  await page.goto('/gallery?category=foundations')
  await expect(page).toHaveURL(/\/foundations$/)
  await page.goto('/gallery?item=scroll-story')
  await expect(page).toHaveURL(/\/patterns\?item=scroll-story$/)
  await expect(page.getByRole('article')).toHaveCount(1)
})
