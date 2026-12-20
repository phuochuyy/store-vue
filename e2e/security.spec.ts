import { expect, test } from '@playwright/test'

// Security headers come from nginx, so these run only against the Docker image (E2E_BASE_URL).
test.skip(!process.env.E2E_BASE_URL, 'Needs the nginx server: set E2E_BASE_URL')

test.describe('security headers', () => {
  test('pages are served with the security headers', async ({ request }) => {
    const headers = (await request.get('/products/1')).headers()

    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['x-frame-options']).toBe('DENY')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['content-security-policy']).toContain("script-src 'self'")
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(headers['cache-control']).toBe('no-cache')
  })

  test('hashed assets are cached for a year, and a missing one is a 404', async ({
    page,
    request,
  }) => {
    await page.goto('/')
    const script = await page.locator('script[type="module"]').getAttribute('src')

    expect((await request.get(script!)).headers()['cache-control']).toContain('immutable')
    expect((await request.get('/assets/missing-chunk.js')).status()).toBe(404)
  })

  test('the app works under the CSP, with no violations', async ({ page }) => {
    const violations: string[] = []
    page.on('console', (message) => {
      if (/content security policy/i.test(message.text())) violations.push(message.text())
    })

    await page.goto('/products/2')
    await page.getByRole('button', { name: 'Add to Cart' }).click()
    await expect(page.locator('.cart-count')).toHaveText('1')

    await page.goto('/')
    await expect(page.locator('.product-card img').first()).toHaveJSProperty('complete', true)

    expect(violations).toEqual([])
  })
})
