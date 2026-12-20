import * as v from 'valibot'

/** Single source of truth for a product: the type is inferred from the schema. */
export const ProductSchema = v.object({
  id: v.pipe(v.number(), v.integer(), v.minValue(1)),
  name: v.pipe(v.string(), v.nonEmpty()),
  description: v.string(),
  price: v.pipe(v.number(), v.minValue(0)),
  originalPrice: v.optional(v.pipe(v.number(), v.minValue(0))),
  image: v.pipe(v.string(), v.url()),
  images: v.optional(v.array(v.pipe(v.string(), v.url()))),
  category: v.pipe(v.string(), v.nonEmpty()),
  stock: v.pipe(v.number(), v.integer(), v.minValue(0)),
  rating: v.pipe(v.number(), v.minValue(0), v.maxValue(5)),
  reviewCount: v.pipe(v.number(), v.integer(), v.minValue(0)),
  brand: v.optional(v.string()),
  isPrime: v.optional(v.boolean()),
  discount: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(100))),
})

export type Product = v.InferOutput<typeof ProductSchema>

export const ProductListSchema = v.array(ProductSchema)

/** A URL query value: takes the first of repeated values and trims it; anything else is ''. */
const queryString = v.pipe(
  v.unknown(),
  v.transform((value) => {
    const first = Array.isArray(value) ? value[0] : value
    return typeof first === 'string' ? first.trim() : ''
  }),
)

/**
 * Product list filters as they appear in a URL query, e.g.
 * `?search=dell&category=electronics&deals=1&limit=8`. Used both for the page URL and the API.
 */
export const ProductQuerySchema = v.object({
  search: v.optional(
    v.pipe(queryString, v.maxLength(100, 'Search must be at most 100 characters')),
  ),
  category: v.optional(queryString),
  deals: v.optional(
    v.pipe(
      queryString,
      v.transform((value) => value === '1'),
    ),
  ),
  limit: v.optional(
    v.pipe(
      queryString,
      v.transform(Number),
      v.integer('Limit must be a whole number'),
      v.minValue(1, 'Limit must be at least 1'),
      v.maxValue(100, 'Limit must be at most 100'),
    ),
  ),
})

export type ProductQuery = v.InferOutput<typeof ProductQuerySchema>
