import { expect, test } from '@playwright/test'

test.describe('shopping flow', () => {
  test('home page shows the hero, categories and product sections', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle('StoreVue')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Big Year-End Sale')
    await expect(page.locator('.category-card')).toHaveCount(8)
    await expect(page.locator('.product-card')).toHaveCount(16)
  })

  test('search → results → detail → add to cart, and the cart survives a reload', async ({
    page,
  }) => {
    await page.goto('/')

    await page.getByRole('searchbox', { name: 'Search' }).fill('  sony  ')
    await page.getByRole('button', { name: 'Search', exact: true }).click()

    await expect(page).toHaveURL('/products?search=sony')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Results for "sony"')
    await expect(page.locator('.product-card')).toHaveCount(1)

    await page.getByRole('link', { name: 'Sony WH-1000XM5 Wireless Headphones' }).click()
    await expect(page).toHaveURL('/products/5')
    await expect(page).toHaveTitle('Sony WH-1000XM5 Wireless Headphones · StoreVue')

    await page.getByRole('button', { name: 'Add to Cart' }).click()
    await expect(page.locator('.cart-count')).toHaveText('1')
    await expect(page.locator('.in-cart')).toHaveText('In your cart: 1')

    await page.reload()
    await expect(page.locator('.cart-count')).toHaveText('1')
    await expect(page.locator('.in-cart')).toHaveText('In your cart: 1')
  })

  test('category cards open the filtered list', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Fashion' }).click()

    await expect(page).toHaveURL('/products?category=clothing')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fashion')
    await expect(page.locator('.product-card')).toHaveCount(2)
  })

  test('the search box follows back/forward navigation', async ({ page }) => {
    await page.goto('/products?search=iphone')
    await page.goto('/products?search=dell')
    await page.goBack()

    await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('iphone')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Results for "iphone"')
  })

  test('the skip link moves focus to the main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop concern')
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main#main')).toBeFocused()
  })
})

test.describe('not found', () => {
  test('an unknown product says so and is kept out of the index', async ({ page }) => {
    await page.goto('/products/999')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Product not found')
    await expect(page).toHaveTitle('Product not found · StoreVue')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
  })

  for (const path of ['/products/abc', '/nowhere']) {
    test(`${path} shows the not-found page`, async ({ page }) => {
      await page.goto(path)

      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, follow',
      )
    })
  }
})

test.describe('mobile layout', () => {
  test('the header fits the screen and search is usable', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile only')
    await page.goto('/')

    const viewport = page.viewportSize()!
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(overflow).toBeLessThanOrEqual(viewport.width)

    const button = page.getByRole('button', { name: 'Search', exact: true })
    const box = (await button.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
  })
})
