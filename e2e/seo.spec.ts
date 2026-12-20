import { expect, test } from '@playwright/test'

test.describe('SEO', () => {
  test('product pages set title, description, canonical and structured data', async ({
    page,
    baseURL,
  }) => {
    await page.goto('/products/1')

    await expect(page).toHaveTitle(
      'Laptop Dell XPS 15 - Intel Core i7, 16GB RAM, 512GB SSD · StoreVue',
    )
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Premium laptop/,
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${baseURL}/products/1`,
    )
    await expect(page.locator('.current-price')).toHaveText('24.990.000 ₫')

    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent()
    expect(JSON.parse(jsonLd!)).toMatchObject({
      '@type': 'Product',
      sku: '1',
      offers: { priceCurrency: 'VND', price: 24990000, availability: 'https://schema.org/InStock' },
    })
  })

  test('search result pages are kept out of the index', async ({ page }) => {
    await page.goto('/products?search=dell')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')

    await page.goto('/products?category=electronics')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow')
  })

  test('robots.txt is served', async ({ request }) => {
    const response = await request.get('/robots.txt')
    expect(response.ok()).toBe(true)
    expect(await response.text()).toContain('User-agent: *')
  })
})
