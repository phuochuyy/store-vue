import { describe, expect, it } from 'vitest'
import {
  filterProducts,
  isDeal,
  parseProductFilters,
  toProductQuery,
} from '@/features/products/filters'
import { findCategory } from '@/features/products/categories'
import { makeProduct } from '@/__tests__/fixtures/products'

const catalogue = [
  makeProduct({
    id: 1,
    name: 'Dell XPS 15 Laptop',
    brand: 'Dell',
    category: 'electronics',
    discount: 17,
  }),
  makeProduct({
    id: 2,
    name: 'iPhone 15 Pro',
    brand: 'Apple',
    category: 'electronics',
    discount: 6,
  }),
  makeProduct({
    id: 3,
    name: 'Cotton T-Shirt',
    category: 'clothing',
    discount: 33,
    description: 'Áo thun cotton',
  }),
  makeProduct({ id: 4, name: 'Slim Jeans', category: 'clothing', discount: 25 }),
]
const ids = (products: { id: number }[]) => products.map((p) => p.id)

describe('isDeal', () => {
  it.each([
    [undefined, false],
    [0, false],
    [20, false],
    [21, true],
  ])('discount %s → %s', (discount, expected) => {
    expect(isDeal(makeProduct({ discount }))).toBe(expected)
  })
})

describe('filterProducts', () => {
  it('returns everything with no filters', () => {
    expect(ids(filterProducts(catalogue, {}))).toEqual([1, 2, 3, 4])
  })

  it('filters by category', () => {
    expect(ids(filterProducts(catalogue, { category: 'clothing' }))).toEqual([3, 4])
  })

  it('filters to deals', () => {
    expect(ids(filterProducts(catalogue, { deals: true }))).toEqual([3, 4])
  })

  it('searches name and brand, ignoring case', () => {
    expect(ids(filterProducts(catalogue, { search: 'APPLE' }))).toEqual([2])
    expect(ids(filterProducts(catalogue, { search: 'laptop' }))).toEqual([1])
  })

  it('requires every search word to match', () => {
    expect(ids(filterProducts(catalogue, { search: 'dell laptop' }))).toEqual([1])
    expect(ids(filterProducts(catalogue, { search: 'dell iphone' }))).toEqual([])
  })

  it('ignores Vietnamese diacritics in the query and the text', () => {
    expect(ids(filterProducts(catalogue, { search: 'ao thun' }))).toEqual([3])
    expect(ids(filterProducts(catalogue, { search: 'Áo' }))).toEqual([3])
  })

  it('ignores surrounding and repeated whitespace', () => {
    expect(ids(filterProducts(catalogue, { search: '   slim    jeans  ' }))).toEqual([4])
  })

  it('combines filters', () => {
    expect(ids(filterProducts(catalogue, { category: 'electronics', search: 'iphone' }))).toEqual([
      2,
    ])
    expect(ids(filterProducts(catalogue, { category: 'electronics', deals: true }))).toEqual([])
  })
})

describe('parseProductFilters', () => {
  it('reads search, category and deals', () => {
    expect(parseProductFilters({ search: 'laptop', category: 'electronics', deals: '1' })).toEqual({
      search: 'laptop',
      category: 'electronics',
      deals: true,
    })
  })

  it('trims values and drops empty ones', () => {
    expect(parseProductFilters({ search: '  laptop ', category: '  ' })).toEqual({
      search: 'laptop',
    })
  })

  it('takes the first of repeated values and tolerates null', () => {
    expect(parseProductFilters({ search: ['a', 'b'], category: null })).toEqual({
      search: 'a',
    })
  })

  it('only treats deals=1 as on', () => {
    expect(parseProductFilters({ deals: 'yes' }).deals).toBeUndefined()
  })

  it('ignores an invalid query instead of throwing', () => {
    expect(parseProductFilters({ search: 'x'.repeat(101), category: 'books' })).toEqual({})
  })
})

describe('toProductQuery', () => {
  it('omits empty filters', () => {
    expect(toProductQuery({})).toEqual({})
    expect(toProductQuery({ search: '   ', category: '', deals: false })).toEqual({})
  })

  it('trims the search and encodes deals as 1', () => {
    expect(toProductQuery({ search: ' laptop ', category: 'electronics', deals: true })).toEqual({
      search: 'laptop',
      category: 'electronics',
      deals: '1',
    })
  })

  it('adds the limit when given', () => {
    expect(toProductQuery({ limit: 4 })).toEqual({ limit: '4' })
  })

  it('round-trips through parseProductFilters', () => {
    const filters = { search: 'laptop', category: 'electronics', deals: true }
    expect(parseProductFilters(toProductQuery(filters))).toEqual(filters)
  })
})

describe('findCategory', () => {
  it('finds a category by id', () => {
    expect(findCategory('clothing')?.name).toBe('Fashion')
  })

  it('returns undefined for unknown or missing ids', () => {
    expect(findCategory('nope')).toBeUndefined()
    expect(findCategory(undefined)).toBeUndefined()
  })
})
