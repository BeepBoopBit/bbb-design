import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function studio(page: Page) {
  await page.goto('/themes')
  await expect(page.getByRole('heading', { level: 1, name: 'Make it yours.' })).toBeVisible()
}
const sample = (page: Page) => page.locator('.themes-studio__preview .brand-sample')
const review = (page: Page) => page.locator('.themes-studio__preview .brand-review > [role="status"]')
/** The site's own theme boundary. */
const site = (page: Page) => page.locator('#root > [data-bbb-theme]')
const accentOf = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate(element => getComputedStyle(element).getPropertyValue('--bbb-color-accent').trim())

test('brand contracts reject incomplete, misspelled, circular and unsafe values; generated themes pass contrast', async ({ page }) => {
  await page.goto('/foundations')
  const result = await page.evaluate(async () => {
    // Vite serves the same public helpers that the library exports.
    const { bbbBrand, softBrand, createBrand } = await import('/src/foundations/brands.ts')
    const { validateBrand, serializeBrand, parseBrand, brandToCSS } = await import('/src/foundations/brandValidation.ts')
    const { checkBrandContrast } = await import('/src/foundations/brandContrast.ts')
    const { brandFromSeeds, defaultSeeds } = await import('/src/foundations/themeSeeds.ts')
    const { starters } = await import('/src/pages/Themes/themeStore.ts')
    const custom = createBrand({ id: 'consumer', name: 'Consumer', extends: softBrand, tokens: { '--bbb-button-radius': 'var(--bbb-radius-full)' } })
    // A consumer identity built only from public APIs: serif headings, round actions, supporting blue as its accent.
    const fieldnotes = createBrand({
      id: 'fieldnotes', name: 'Fieldnotes', extends: bbbBrand,
      logo: { type: 'wordmark', text: 'fieldnotes', suffix: '.', label: 'Fieldnotes' },
      tokens: { '--bbb-font-heading': 'var(--bbb-font-serif)', '--bbb-button-radius': 'var(--bbb-radius-full)' },
      modes: Object.fromEntries((['light', 'dark'] as const).map(mode => [mode, {
        '--bbb-color-accent': 'var(--bbb-color-supporting)',
        '--bbb-color-accent-hover': 'var(--bbb-color-supporting-hover)',
        '--bbb-color-accent-pressed': 'var(--bbb-color-supporting-pressed)',
        '--bbb-color-accent-text': 'var(--bbb-color-supporting-hover)',
        '--bbb-color-accent-subtle': 'var(--bbb-color-supporting-subtle)',
      }])),
    })
    const cases = [
      { ...custom, schemaVersion: 2 },
      { ...custom, modes: { light: custom.modes.light } },
      { ...custom, modes: { ...custom.modes, dark: {} } },
      { ...custom, tokens: { '--bbb-colour-accent': 'red' } },
      { ...custom, tokens: { '--bbb-button-radius': 'var(--bbb-missing)' } },
      { ...custom, tokens: { '--bbb-radius-md': 'var(--bbb-radius-lg)', '--bbb-radius-lg': 'var(--bbb-radius-md)' } },
      { ...custom, tokens: { '--bbb-font-sans': 'serif; color: red' } },
      { ...custom, tokens: { '--bbb-button-radius': 'not-a-length' } },
      { ...custom, logo: { type: 'image', light: 'javascript:alert(1)', label: 'Unsafe' } },
    ]
    // Seeds from anywhere on the color wheel, light and dark, saturated and grey.
    const seeded = [...starters.map(starter => starter.seeds), ...Array.from({ length: 40 }, (_, i) => {
      const hex = (n: number) => `#${((n * 2654435761) >>> 8 & 0xffffff).toString(16).padStart(6, '0')}`
      return { ...defaultSeeds, accent: hex(i * 5 + 1), support: hex(i * 5 + 2), success: hex(i * 5 + 3), warning: hex(i * 5 + 4), danger: hex(i * 5 + 5),
        neutral: (['pure', 'cool', 'warm', 'tinted'] as const)[i % 4], tint: (i % 5) / 4, roundness: (i % 5) / 2 }
    })].map((seeds, i) => brandFromSeeds({ id: `seeded-${i}`, name: 'Seeded', seeds }))
    return {
      defaults: [bbbBrand, softBrand, custom, fieldnotes].map(brand => validateBrand(brand)),
      rejected: cases.map(brand => validateBrand(brand).length > 0),
      roundtrip: parseBrand(serializeBrand(custom)), css: brandToCSS(custom),
      contrast: [bbbBrand, softBrand, fieldnotes, ...seeded].map(brand => ({ id: brand.id, issues: validateBrand(brand).length, checks: checkBrandContrast(brand) })),
    }
  })
  expect(result.defaults).toEqual([[], [], [], []])
  expect(result.rejected.every(Boolean)).toBe(true)
  expect(result.roundtrip.tokens['--bbb-button-radius']).toBe('var(--bbb-radius-full)')
  expect(result.css).toContain('[data-bbb-brand="consumer"][data-bbb-mode="dark"]')
  expect(result.css).toContain('--bbb-button-radius: var(--bbb-radius-full)')
  for (const brand of result.contrast) {
    expect(brand.issues, brand.id).toBe(0)
    expect(brand.checks).toHaveLength(54)
    expect(brand.checks.filter(check => !check.pass), brand.id).toEqual([])
  }
})

test('the studio sample reaches navigation, fields, tables, menus and modals in both modes', async ({ page }) => {
  await studio(page)
  await page.getByRole('button', { name: 'Create a theme from Forest' }).click()
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('bbb-themes-v1')!)[0].id)
  for (const [card, brand, logo] of [['Standard', 'bbb', 'BBB'], ['Soft', 'soft', 'Soft'], ['Forest', id, 'BBB']]) {
    await page.getByRole('list', { name: 'Saved themes' }).getByRole('button', { name: new RegExp(`^${card}`) }).click()
    for (const mode of ['Light', 'Dark']) {
      await page.getByRole('radiogroup', { name: 'Preview mode' }).getByRole('radio', { name: mode, exact: true }).check({ force: true })
      await expect(sample(page)).toHaveAttribute('data-bbb-brand', brand)
      await expect(sample(page)).toHaveAttribute('data-bbb-mode', mode.toLowerCase())
      await expect(sample(page).getByRole('img', { name: logo, exact: true })).toBeVisible()
      await sample(page).getByRole('button', { name: /Preview project access/ }).click()
      await expect(page.locator('.bbb-dropdown-surface')).toHaveAttribute('data-bbb-brand', brand)
      await page.keyboard.press('Escape')
      await expect(page.locator('.bbb-select__popover')).toBeHidden()
      await sample(page).getByRole('button', { name: 'Preview dialog' }).click()
      const overlay = page.locator('.bbb-modal-overlay')
      await expect(overlay).toHaveAttribute('data-bbb-brand', brand)
      await expect(overlay).toHaveAttribute('data-bbb-mode', mode.toLowerCase())
      await page.keyboard.press('Escape')
      await expect(sample(page).getByRole('button', { name: 'Preview dialog' })).toBeFocused()
      await expect(overlay).toBeHidden()
    }
    await expect(review(page)).toHaveText('54 contrast checks pass across light and dark.')
    await sample(page).getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(sample(page).getByRole('table', { name: 'Brand preview projects' })).toBeVisible()
    await sample(page).getByRole('link', { name: 'Overview', exact: true }).click()
  }
})

test('a theme applies across the site, persists, and returns the site to Standard when deleted', async ({ page }) => {
  await studio(page)
  await page.getByRole('button', { name: 'Create a theme from Ember' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Ember is ready to edit.' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Theme name' }).fill('Launch')
  await page.getByRole('textbox', { name: 'Accent', exact: true }).fill('#0f766e')
  await page.getByRole('button', { name: 'Use on site' }).click()
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('bbb-themes-v1')!)[0].id)
  await expect(site(page)).toHaveAttribute('data-bbb-brand', id)
  expect(await accentOf(page, '#root > [data-bbb-theme]')).toBe('#0f766e')
  await expect(page.getByRole('list', { name: 'Saved themes' }).getByRole('button', { name: /^Launch/ })).toContainText('On site')

  // Every section, after a reload, and in the demo product.
  for (const path of ['/components', '/foundations?item=color', '/patterns', '/components/button', '/product']) {
    await page.goto(path)
    await expect(site(page)).toHaveAttribute('data-bbb-brand', id)
  }
  await page.goto('/components')
  await page.getByRole('button', { name: 'Appearance' }).click()
  await expect(page.getByRole('button', { name: /Theme/ })).toContainText('Launch · yours')
  await page.getByRole('link', { name: 'Make your own theme' }).click()
  await expect(page).toHaveURL(/\/themes$/)
  await expect(page.getByRole('textbox', { name: 'Theme name' })).toHaveValue('Launch')

  await page.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Launch was deleted. The site is back on Standard.' })).toBeVisible()
  await expect(site(page)).toHaveAttribute('data-bbb-brand', 'bbb')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(site(page)).toHaveAttribute('data-bbb-brand', id)
  await page.getByRole('button', { name: 'Delete' }).click()
  await page.reload()
  await expect(site(page)).toHaveAttribute('data-bbb-brand', 'bbb')
  await expect(page.getByRole('list', { name: 'Saved themes' }).getByRole('button')).toHaveCount(2)
})

test('a sidebar style colors every sidebar and keeps its contents readable', async ({ page }) => {
  await studio(page)
  await page.getByRole('button', { name: 'Create a theme from Periwinkle' }).click()
  await page.getByRole('radiogroup', { name: 'Preview mode' }).getByRole('radio', { name: 'Light', exact: true }).check({ force: true })
  const color = (locator: ReturnType<Page['locator']>, property: string) => locator.evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), property)
  const sampleSidebar = sample(page).locator('.bbb-sidebar-region')
  const canvas = await color(sample(page).locator('.brand-sample__main'), 'background-color')
  await page.getByRole('radiogroup', { name: 'Sidebar' }).getByRole('radio', { name: 'Match', exact: true }).check({ force: true })
  const matched = await color(sampleSidebar, 'background-color')
  for (const style of ['Tinted', 'Dark', 'Accent']) {
    await page.getByRole('radiogroup', { name: 'Sidebar' }).getByRole('radio', { name: style, exact: true }).check({ force: true })
    await expect(review(page)).toHaveText('54 contrast checks pass across light and dark.')
    const background = await color(sampleSidebar, 'background-color')
    expect(background, style).not.toBe(matched)
    expect(background, style).not.toBe(canvas)
  }
  await page.getByRole('button', { name: 'Use on site' }).click()
  const sidebar = await page.evaluate(() => getComputedStyle(document.querySelector('#root > [data-bbb-theme]')!).getPropertyValue('--bbb-color-sidebar').trim())
  const rgb = await page.evaluate(value => { const probe = document.createElement('i'); probe.style.color = value; document.body.append(probe); const rgb = getComputedStyle(probe).color; probe.remove(); return rgb }, sidebar)
  // The docs sidebar and the demo product's AppShell sidebar both take it.
  await page.goto('/patterns?item=product-demo')
  await expect(page.locator('.gallery-sidebar')).toHaveCSS('background-color', rgb)
  await expect(page.locator('.bbb-app-shell__sidebar')).toHaveCSS('background-color', rgb)
  const scan = await new AxeBuilder({ page }).include('.bbb-app-shell__sidebar').include('.gallery-sidebar').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
})

test('advanced tokens win over seeds, reject invalid values, and gate exports on contrast', async ({ page }) => {
  await studio(page)
  await page.getByRole('button', { name: 'Create a theme from Ocean' }).click()
  await expect(review(page)).toHaveText('54 contrast checks pass across light and dark.')
  const token = page.getByRole('textbox', { name: '--bbb-color-on-accent', exact: true })
  await token.fill('#cccccc')
  await token.press('Enter')
  await expect(review(page)).toContainText(/contrast pairings? need attention/)
  await expect(page.getByRole('button', { name: 'Download CSS' })).toBeDisabled()
  await expect(page.locator('.theme-token[data-edited]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Reset --bbb-color-on-accent' }).click()
  await expect(review(page)).toHaveText('54 contrast checks pass across light and dark.')

  await page.getByRole('searchbox', { name: 'Filter tokens' }).fill('radius-md')
  await page.getByRole('radio', { name: 'Type, shape & motion' }).check({ force: true })
  const radius = page.getByRole('textbox', { name: '--bbb-radius-md', exact: true })
  await radius.fill('var(--bbb-not-a-token)')
  await radius.press('Enter')
  await expect(radius).toHaveAttribute('aria-invalid', 'true')
  await radius.fill('0.25rem')
  await radius.press('Enter')
  await expect(radius).not.toHaveAttribute('aria-invalid')
  await expect(sample(page)).toHaveCSS('--bbb-radius-md', '0.25rem')
})

test('themes export as presets, import back, and travel as share links', async ({ page }) => {
  // Clipboard permissions are Chromium-only; a stub keeps the check the same in every engine.
  await page.addInitScript(() => {
    let copied = ''
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (text: string) => { copied = text },
      readText: async () => copied,
    } })
  })
  await studio(page)
  await page.getByRole('button', { name: 'Create a theme from Grape' }).click()
  await page.getByRole('textbox', { name: 'Theme name' }).fill('Night shift')
  const jsonDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download JSON' }).click()
  const download = await jsonDownload
  expect(download.suggestedFilename()).toBe('night-shift.brand.json')
  let json = ''
  for await (const chunk of (await download.createReadStream())!) json += chunk.toString()
  expect(JSON.parse(json).logo.label).toBe('BBB')
  const cssDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download CSS' }).click()
  let css = ''
  for await (const chunk of (await (await cssDownload).createReadStream())!) css += chunk.toString()
  expect(css).toContain('[data-bbb-brand="night-shift"][data-bbb-mode="dark"]')

  // Exported CSS on a static boundary matches the live preview.
  await page.evaluate(css => {
    const style = document.createElement('style'); style.textContent = css; document.head.append(style)
    const probe = document.createElement('div'); probe.className = 'bbb-theme'; probe.dataset.bbbTheme = ''
    probe.dataset.bbbBrand = 'night-shift'; probe.dataset.bbbMode = 'light'; probe.id = 'exported-brand-check'; document.body.append(probe)
  }, css)
  await page.getByRole('radiogroup', { name: 'Preview mode' }).getByRole('radio', { name: 'Light', exact: true }).check({ force: true })
  expect(await accentOf(page, '#exported-brand-check')).toBe(await accentOf(page, '.themes-studio__preview .brand-sample'))

  const importField = page.getByRole('textbox', { name: 'Import a brand preset' })
  await importField.fill('{"schemaVersion":99}')
  await page.getByRole('button', { name: 'Import as a new theme' }).click()
  await expect(importField).toHaveAttribute('aria-invalid', 'true')
  await importField.fill(json)
  await page.getByRole('button', { name: 'Import as a new theme' }).click()
  await expect(page.getByRole('textbox', { name: 'Theme name' })).toHaveValue('Night shift 2')
  await expect(page.locator('.theme-token[data-edited]')).toHaveCount(0)
  await expect(review(page)).toHaveText('54 contrast checks pass across light and dark.')

  await page.getByRole('button', { name: 'Copy share link' }).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/\/themes\?share=/)
  await page.evaluate(() => localStorage.removeItem('bbb-themes-v1'))
  await page.goto(link)
  await expect(page).toHaveURL(/\/themes$/)
  await page.getByRole('button', { name: 'Add to my themes' }).click()
  await expect(page.getByRole('textbox', { name: 'Theme name' })).toHaveValue('Night shift 2')
  await expect(page.getByRole('list', { name: 'Saved themes' }).getByRole('button')).toHaveCount(3)
})

test('image logos follow the color mode, and nested modes resolve from the preset', async ({ page }) => {
  await page.route('**/brand-test-*.svg', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="30"><text y="24">Example</text></svg>' }))
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/tests/fixtures/brands.html')
  await expect(page.getByTestId('asset-light').locator('img')).toHaveAttribute('src', '/brand-test-light.svg')
  await expect(page.getByTestId('asset-dark').locator('img')).toHaveAttribute('src', '/brand-test-dark.svg')
  const parent = page.getByTestId('parent')
  await expect(parent).toHaveAttribute('data-bbb-mode', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(parent).toHaveAttribute('data-bbb-mode', 'dark')
  const light = page.getByTestId('light-child')
  await expect(light).toHaveAttribute('data-bbb-mode', 'light')
  expect(await accentOf(page, '[data-testid="parent"]')).not.toBe(await accentOf(page, '[data-testid="light-child"]'))
  await expect(light.getByRole('button', { name: 'Inherited shape' })).toHaveCSS('border-radius', '999px')
  await expect(page.getByTestId('other-brand').getByRole('button', { name: 'Independent shape' })).not.toHaveCSS('border-radius', '999px')
  await light.getByRole('button', { name: 'Open nested dialog' }).click()
  await expect(page.locator('.bbb-modal-overlay')).toHaveAttribute('data-bbb-mode', 'light')
  await expect(page.locator('.bbb-modal-overlay')).toHaveAttribute('data-bbb-brand', 'consumer')
  await page.keyboard.press('Escape')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(parent).toHaveCSS('--bbb-duration-fast', '0ms')
})

for (const mode of ['light', 'dark'] as const) test(`the theme studio stays accessible at narrow widths and enlarged text in ${mode}`, async ({ page }) => {
  // Reduced motion settles theme color transitions, so axe measures final colors.
  await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' })
  await studio(page)
  await page.getByRole('button', { name: 'Create a theme from Citrus' }).click()
  await expect(review(page)).toHaveText('54 contrast checks pass across light and dark.')
  const scan = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations
  expect(await scan()).toEqual([])
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(await scan()).toEqual([])
  }
})

test('the preview follows the site mode until one is chosen, and old brand workspace links open the studio', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/foundations?item=brand-workspace')
  await expect(page).toHaveURL(/\/themes$/)
  await expect(page.locator('.site-header').getByRole('link', { name: 'Themes', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('navigation', { name: 'Section navigation' }).getByRole('link', { name: 'Advanced tokens' })).toHaveAttribute('href', '#theme-advanced')
  await expect(sample(page)).toHaveAttribute('data-bbb-mode', 'dark')
  const toggle = page.locator('.gallery-appearance-controls').getByRole('button', { name: /Color mode:/ })
  await toggle.click()
  await expect(sample(page)).toHaveAttribute('data-bbb-mode', 'light')
  await toggle.click()
  await expect(sample(page)).toHaveAttribute('data-bbb-mode', 'dark')
  await page.getByRole('radiogroup', { name: 'Preview mode' }).getByRole('radio', { name: 'Light', exact: true }).check({ force: true })
  await expect(sample(page)).toHaveAttribute('data-bbb-mode', 'light')
  await expect(site(page)).toHaveAttribute('data-bbb-mode', 'dark')
})
