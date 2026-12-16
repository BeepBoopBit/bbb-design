import { expect, test } from '@playwright/test'

// The Taskboard reference product at /product: the views, actions, and task details work together.

const switcher = (page: import('@playwright/test').Page) => page.getByRole('navigation', { name: 'Task lists' })
const sidebar = (page: import('@playwright/test').Page) => page.getByRole('navigation', { name: 'Pages' })

test.describe('Taskboard reference product', () => {
  test('switches between Inbox, Today and Upcoming and reaches the other sections', async ({ page }) => {
    await page.goto('/product')
    await expect(switcher(page).getByRole('button', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page')
    await switcher(page).getByRole('button', { name: 'Today' }).click()
    await expect(switcher(page).getByRole('button', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
    await switcher(page).getByRole('button', { name: 'Upcoming' }).click()
    await expect(switcher(page).getByRole('button', { name: 'Upcoming' })).toHaveAttribute('aria-current', 'page')
    await sidebar(page).getByRole('link', { name: 'Components' }).click()
    await expect(page.getByRole('heading', { name: 'Components', level: 1 })).toBeVisible()
    await sidebar(page).getByRole('link', { name: 'Settings' }).click()
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
  })

  test('opens a project with its sections', async ({ page }) => {
    await page.goto('/product#projects')
    await page.getByRole('link', { name: /^Launch/ }).click()
    await expect(page.getByRole('heading', { name: 'Launch', level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: /In progress/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Next up/ })).toBeVisible()
  })

  test('adds a task to a project from its quick add', async ({ page }) => {
    await page.goto('/product#project/brand')
    await page.getByRole('textbox', { name: 'Add to Brand' }).fill('Choose the logo colour')
    await page.keyboard.press('Enter')
    await expect(page.getByText('Choose the logo colour', { exact: true })).toBeVisible()
  })

  test('adds a task from the inbox and completes it with an undo', async ({ page }) => {
    await page.goto('/product#inbox')
    const add = page.getByRole('textbox', { name: 'Add a task' })
    await add.fill('Write the release notes')
    await add.press('Enter')
    await expect(page.getByText('Write the release notes', { exact: true })).toBeVisible()

    await page
      .locator('label.bbb-task-row__check', { has: page.getByRole('checkbox', { name: 'Complete Write the release notes' }) })
      .click()
    await expect(page.getByText('Completed “Write the release notes”')).toBeVisible()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('checkbox', { name: 'Complete Write the release notes' })).not.toBeChecked()
  })

  test('edits a task in the sheet and saves it', async ({ page }) => {
    await page.goto('/product#inbox')
    await page.getByRole('button', { name: 'Review the pricing table copy' }).click()
    const sheet = page.getByRole('dialog')
    await expect(sheet).toBeVisible()
    await sheet.getByRole('textbox', { name: 'Title' }).fill('Review the pricing table copy and footnotes')
    await sheet.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Changes saved')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Review the pricing table copy and footnotes' })).toBeVisible()
  })

  test('shows details in a side pane when the setting asks for it', async ({ page }) => {
    await page.goto('/product#settings')
    await page.locator('.product-setting', { hasText: 'Task details' }).getByRole('button').click()
    await page.getByRole('option', { name: 'Side pane' }).click()
    await page.goto('/product#inbox')
    await page.getByRole('button', { name: 'Confirm the launch date with the venue' }).click()
    await expect(page.getByRole('complementary', { name: 'Task details' })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.getByRole('button', { name: 'Close details' }).click()
    await expect(page.getByRole('complementary', { name: 'Task details' })).toHaveCount(0)
  })
})
