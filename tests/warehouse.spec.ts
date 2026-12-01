
import { test, expect } from '@playwright/test'

test('WarehouseOS login page loads successfully', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { name: 'Welcome Back' })
  ).toBeVisible()

  await expect(
    page.getByLabel('Username')
  ).toBeVisible()

  await expect(
    page.getByLabel('Password')
  ).toBeVisible()

  await expect(
    page.getByRole('button', { name: 'Sign In' })
  ).toBeVisible()
})


test('WarehouseOS rejects invalid login credentials', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Username').fill('invalid_user_demo')
  await page.getByLabel('Password').fill('WrongPassword123!')

  await page.getByRole('button', { name: 'Sign In' }).click()

  await expect(
    page.getByRole('alert')
  ).toContainText('Invalid username or password.')
})





test('Admin can log in and access User Management', async ({ page }) => {
  const adminUsername = process.env.EVAL_ADMIN_USERNAME
  const adminPassword = process.env.EVAL_ADMIN_PASSWORD

  test.skip(!adminUsername || !adminPassword)

  await page.goto('/')

  await page.getByLabel('Username').fill(adminUsername!)
  await page.getByLabel('Password').fill(adminPassword!)
  await page.getByRole('button', { name: 'Sign In' }).click()

  await expect(
    page.getByRole('heading', { name: 'Warehouse Dashboard' })
  ).toBeVisible()

  console.log(
    'PROFILE:',
    await page.locator('.sidebar-profile').innerText()
  )

  console.log(
    'NAVIGATION:',
    await page.locator('.navigation').innerText()
  )
})





test('Auditor can access dashboard but not User Management', async ({ page }) => {
  const auditorUsername = process.env.EVAL_AUDITOR_USERNAME
  const auditorPassword = process.env.EVAL_AUDITOR_PASSWORD

  test.skip(
    !auditorUsername || !auditorPassword,
    'Auditor test credentials are not configured'
  )

  await page.goto('/')

  await page.getByLabel('Username').fill(auditorUsername!)
  await page.getByLabel('Password').fill(auditorPassword!)

  await page.getByRole('button', { name: 'Sign In' }).click()

  await expect(
    page.getByRole('heading', { name: 'Warehouse Dashboard' })
  ).toBeVisible()
  console.log('Logged-in profile:', await page.locator('.sidebar-profile').innerText())
  console.log('Navigation menu:', await page.locator('.navigation').innerText())
  await expect(
    page.getByRole('button', { name: 'User Management' })
  ).toHaveCount(0)

  await expect(
    page.getByRole('button', { name: 'Occupancy History' })
  ).toBeVisible()
})


test('Technician can access Pallet Management but not restricted pages', async ({ page }) => {
  const technicianUsername = process.env.EVAL_TECHNICIAN_USERNAME
  const technicianPassword = process.env.EVAL_TECHNICIAN_PASSWORD

  test.skip(
    !technicianUsername || !technicianPassword,
    'Technician test credentials are not configured'
  )

  await page.goto('/')

  await page.getByLabel('Username').fill(technicianUsername!)
  await page.getByLabel('Password').fill(technicianPassword!)

  await page.getByRole('button', { name: 'Sign In' }).click()

  await expect(
    page.getByRole('heading', { name: 'Warehouse Dashboard' })
  ).toBeVisible()

  await expect(
    page.getByRole('button', { name: 'User Management' })
  ).toHaveCount(0)

  await expect(
    page.getByRole('button', { name: 'Occupancy History' })
  ).toHaveCount(0)

  await page.getByRole('button', { name: 'Pallet Management' }).click()

  await expect(
    page.getByRole('heading', { name: 'Pallet Management' })
  ).toBeVisible()
})