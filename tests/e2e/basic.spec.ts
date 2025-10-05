import { test, expect } from '@playwright/test'

test('home → bmi page', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('WTH Fitness App')).toBeVisible()
  await page.getByRole('link', { name: 'Start' }).first().click()
  await page.getByRole('link', { name: 'Start' }).click({ force: true })
  await page.goto('/tests/bmi')
  await expect(page.getByText('Body Mass Index')).toBeVisible()
})

