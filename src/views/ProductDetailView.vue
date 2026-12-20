<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'
import { ApiError } from '@/api/client'
import QueryState from '@/components/QueryState.vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { APP_CONFIG } from '@/config/app'
import { useCartStore } from '@/features/cart/store'
import ProductImage from '@/features/products/components/ProductImage.vue'
import ProductRating from '@/features/products/components/ProductRating.vue'
import { findCategory } from '@/features/products/categories'
import { toProductQuery } from '@/features/products/filters'
import { useProductQuery } from '@/features/products/queries'
import { formatPrice } from '@/utils/format'

const props = defineProps<{
  id: number
}>()

const route = useRoute()
const cart = useCartStore()
const { data: product, status, error, isLoading, refetch } = useProductQuery(() => props.id)

const notFound = computed(() => error.value instanceof ApiError && error.value.status === 404)

const categoryName = computed(() => {
  const category = product.value?.category
  return findCategory(category)?.name ?? category
})

usePageMeta({
  title: () => (notFound.value ? 'Product not found' : product.value?.name),
  description: () => product.value?.description,
  noindex: notFound,
})

/** Product structured data, so search results can show price, stock and rating. */
const structuredData = computed(() => {
  const p = product.value
  if (!p) return undefined
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: p.image,
    sku: String(p.id),
    ...(p.brand && { brand: { '@type': 'Brand', name: p.brand } }),
    ...(p.reviewCount > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: p.rating,
        reviewCount: p.reviewCount,
      },
    }),
    offers: {
      '@type': 'Offer',
      url: `${APP_CONFIG.siteUrl || window.location.origin}${route.path}`,
      priceCurrency: 'VND',
      price: p.price,
      availability: `https://schema.org/${p.stock > 0 ? 'InStock' : 'OutOfStock'}`,
      seller: { '@type': 'Organization', name: APP_CONFIG.brand },
    },
  }
  // Escape "<" so a product name can never close the script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c')
})

useHead({
  script: () =>
    structuredData.value
      ? [{ type: 'application/ld+json', innerHTML: structuredData.value, key: 'product-jsonld' }]
      : [],
})
</script>

<template>
  <div class="product-detail container">
    <div v-if="notFound" class="status-panel">
      <h1>Product not found</h1>
      <p>This product does not exist or is no longer available.</p>
      <RouterLink :to="{ name: 'products' }">Browse all products</RouterLink>
    </div>

    <QueryState
      v-else
      :status="status"
      :loading="isLoading"
      error-message="Could not load the product. Please try again."
      @retry="refetch()"
    >
      <article v-if="product" class="detail">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink :to="{ name: 'products' }">Products</RouterLink>
          <span aria-hidden="true"> › </span>
          <RouterLink
            :to="{ name: 'products', query: toProductQuery({ category: product.category }) }"
          >
            {{ categoryName }}
          </RouterLink>
        </nav>

        <div class="detail-body">
          <div class="detail-image">
            <ProductImage
              :src="product.image"
              :alt="product.name"
              :width="600"
              :height="600"
              sizes="(max-width: 768px) 100vw, 600px"
              loading="eager"
            />
          </div>

          <div class="detail-info">
            <h1>{{ product.name }}</h1>
            <p v-if="product.brand" class="brand">Brand: {{ product.brand }}</p>
            <ProductRating
              v-if="product.rating"
              :rating="product.rating"
              :review-count="product.reviewCount"
            />

            <div class="price">
              <span class="current-price">{{ formatPrice(product.price) }}</span>
              <span v-if="product.originalPrice" class="original-price">
                {{ formatPrice(product.originalPrice) }}
              </span>
              <span v-if="product.discount" class="discount">-{{ product.discount }}%</span>
            </div>

            <p class="description">{{ product.description }}</p>

            <p class="stock" :class="{ 'out-of-stock': product.stock === 0 }">
              {{ product.stock > 0 ? `In stock: ${product.stock}` : 'Out of stock' }}
            </p>
            <p v-if="product.isPrime" class="prime">✓ Free shipping with Prime</p>

            <button
              type="button"
              class="add-to-cart-btn"
              :disabled="!cart.canAdd(product)"
              @click="cart.add(product)"
            >
              {{ product.stock === 0 ? 'Out of Stock' : 'Add to Cart' }}
            </button>
            <p v-if="cart.quantityOf(product.id) > 0" class="in-cart" aria-live="polite">
              In your cart: {{ cart.quantityOf(product.id) }}
            </p>
          </div>
        </div>
      </article>
    </QueryState>
  </div>
</template>

<style scoped>
.product-detail {
  padding-top: 1.5rem;
  padding-bottom: 2rem;
}

.detail {
  background: var(--color-surface);
  padding: 1.5rem;
}

.breadcrumb {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  margin-bottom: 1rem;
}

.breadcrumb a {
  color: var(--color-link);
}

.detail-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2rem;
}

.detail-image {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface-muted);
  min-height: 300px;
  max-height: 450px;
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.detail-info h1 {
  font-size: 1.5rem;
  line-height: 1.3;
}

.brand {
  color: var(--color-text-muted);
}

.price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.75rem;
}

.current-price {
  font-size: 1.75rem;
  font-weight: bold;
  color: var(--color-price);
}

.original-price {
  color: var(--color-text-subtle);
  text-decoration: line-through;
}

.discount {
  color: var(--color-sale);
  font-weight: bold;
}

.stock {
  color: var(--color-success);
  font-weight: 500;
}

.stock.out-of-stock {
  color: var(--color-danger);
}

.prime {
  color: var(--color-link);
}

.add-to-cart-btn {
  max-width: 300px;
  padding: 0.75rem;
  background: var(--color-cta);
  color: var(--color-text);
  border: none;
  border-radius: var(--radius-pill);
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: var(--color-cta-hover);
}

.add-to-cart-btn:disabled {
  background: var(--color-disabled);
  cursor: not-allowed;
}

.in-cart {
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

@media (max-width: 768px) {
  .detail-body {
    grid-template-columns: 1fr;
  }
}
</style>
