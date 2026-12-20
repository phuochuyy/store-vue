import type { Product } from '@/features/products/schemas'

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: 'Test Product',
    description: 'A product used in tests',
    price: 1000000,
    image: 'https://example.com/product.jpg',
    category: 'electronics',
    stock: 10,
    rating: 4,
    reviewCount: 12,
    ...overrides,
  }
}
