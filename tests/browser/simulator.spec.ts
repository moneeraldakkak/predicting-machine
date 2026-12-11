import { test, expect } from '@playwright/test'

test('machine controls, scenarios, export, and reset work together', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Understand your machine.' })).toBeVisible()
  await page.getByRole('button', { name: 'See inside' }).click()
  await expect(page.getByRole('img', { name: /Internal CNC mechanism/ })).toBeVisible()
  await page.getByRole('button', { name: 'Start machine' }).click()
  await expect(page.locator('.runtime b')).not.toHaveText('00:00')
  await expect(page.locator('.sensor-number').nth(2)).toContainText('1,500')
  await page.getByRole('button', { name: 'Stop machine' }).click()
  const runtime = await page.locator('.runtime b').textContent()
  await page.waitForTimeout(1200)
  await expect(page.locator('.runtime b')).toHaveText(runtime!)
  await page.getByLabel('Try a scenario').selectOption('worn')
  await expect(page.locator('.sensor-number').nth(1)).toContainText('85.0')
  await expect(page.locator('.prediction-panel')).toContainText('Critical: Tool wear')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export readings' }).click()
  expect((await downloadPromise).suggestedFilename()).toBe('foresee-sensor-readings.csv')
  await page.getByRole('button', { name: 'Sensor analytics' }).click()
  await expect(page.locator('.analytics-card')).toHaveCount(5)
  await page.getByRole('button', { name: 'Event log', exact: true }).click()
  await expect(page.locator('.event-panel')).toContainText('Scenario applied: worn')
  await page.getByRole('button', { name: 'Simulator', exact: true }).click()
  await page.getByRole('button', { name: 'Reset simulation' }).click()
  await expect(page.locator('.runtime b')).toHaveText('00:00')
  await expect(page.getByRole('button', { name: 'Export readings' })).toBeDisabled()
  expect(errors).toEqual([])
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.screenshot({ path: 'test-results/desktop.png', fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: true })
})

test('REST rejects malformed and out-of-range data', async ({ request }) => {
  for (const data of [{}, { parameters: { speed: 50000, load: 40, ambient: 25, cooling: 80 }, previous: {} }]) {
    expect((await request.post('/api/simulate', { data })).status()).toBe(400)
  }
})

test('UI displays backend predictions verbatim and clears failed predictions', async ({ page }) => {
  await page.route('**/api/predict', route => route.fulfill({ json: {
    prediction: { risk: 17, cause: 'Excessive torque', seconds: null, status: 'Attention', source: 'ai-model', modelVersion: 'test-model' },
  } }))
  await page.goto('/')
  await page.getByLabel('Try a scenario').selectOption('worn')
  await expect(page.locator('.risk-stat strong')).toHaveText('17%')
  await expect(page.locator('.prediction-panel')).toContainText('Attention: Excessive torque')
  await expect(page.locator('.prediction-time strong')).toHaveText('—')
  await page.unroute('**/api/predict')
  await page.route('**/api/predict', route => route.fulfill({ status: 503, json: { message: 'Model unavailable' } }))
  await page.getByLabel('Try a scenario').selectOption('normal')
  await expect(page.locator('.risk-stat strong')).toHaveText('—')
  await expect(page.getByRole('alert')).toContainText('Prediction unavailable')
})

test('prediction endpoint returns a typed result without advancing time', async ({ request }) => {
  const data = {
    parameters: { speed: 1500, load: 40, ambient: 25, cooling: 80 },
    reading: { torque: 33.3, wear: 85, rpm: 1500, air: 25, process: 40, elapsed: 120 },
  }
  const response = await request.post('/api/predict', { data })
  expect(response.status()).toBe(200)
  expect(await response.json()).toMatchObject({ prediction: { risk: 85, status: 'Critical', cause: 'Tool wear', source: 'simulation', modelVersion: 'threshold-v1' } })
  expect((await request.post('/api/predict', { data: { ...data, reading: { ...data.reading, wear: '85' } } })).status()).toBe(400)
})
