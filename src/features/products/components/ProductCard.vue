<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore } from '@/features/cart/store'
import { formatPrice } from '@/utils/format'
import type { Product } from '../schemas'
import ProductImage from './ProductImage.vue'
import ProductRating from './ProductRating.vue'

const props = defineProps<{
  product: Product
}>()

const cart = useCartStore()

const detailRoute = computed(() => ({
  name: 'product-detail',
  params: { id: String(props.product.id) },
}))
const inStock = computed(() => props.product.stock > 0)
const canAdd = computed(() => cart.canAdd(props.product))
const buttonLabel = computed(() => {
  if (!inStock.value) return 'Out of Stock'
  if (!canAdd.value) return 'All in Cart'
  return 'Add to Cart'
})
</script>

<template>
  <article class="product-card">
    <div class="product-image-container">
      <ProductImage
        :src="product.image"
        :alt="product.name"
        :width="400"
        :height="400"
        sizes="(max-width: 480px) 50vw, (max-width: 768px) 33vw, 250px"
      />
      <div v-if="product.isPrime" class="prime-badge">Prime</div>
      <div v-if="product.discount" class="discount-badge">-{{ product.discount }}%</div>
    </div>

    <div class="product-info">
      <h3 class="product-name" :title="product.name">
        <RouterLink :to="detailRoute" class="product-link">{{ product.name }}</RouterLink>
      </h3>

      <ProductRating
        v-if="product.rating"
        :rating="product.rating"
        :review-count="product.reviewCount"
      />

      <div class="product-price">
        <span class="current-price">{{ formatPrice(product.price) }}</span>
        <span v-if="product.originalPrice" class="original-price">
          {{ formatPrice(product.originalPrice) }}
        </span>
      </div>

      <div v-if="product.brand" class="product-brand">Brand: {{ product.brand }}</div>

      <div v-if="product.isPrime" class="prime-info">
        <span class="prime-icon" aria-hidden="true">✓</span>
        Free shipping
      </div>

      <button type="button" class="add-to-cart-btn" :disabled="!canAdd" @click="cart.add(product)">
        {{ buttonLabel }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.product-card:hover {
  box-shadow: var(--shadow-raised);
  transform: translateY(-2px);
}

.product-image-container {
  position: relative;
  width: 100%;
  height: 200px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface-muted);
}

.prime-badge,
.discount-badge {
  position: absolute;
  top: 0.5rem;
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: bold;
}

.prime-badge {
  left: 0.5rem;
  background: var(--color-accent);
  color: var(--color-on-accent);
}

.discount-badge {
  right: 0.5rem;
  background: var(--color-sale);
  color: var(--color-on-sale);
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-rating {
  margin-bottom: 0.5rem;
}

.product-name {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--color-text);
  margin: 0 0 0.5rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.8em;
}

.product-link {
  color: inherit;
  text-decoration: none;
}

/* Stretch the name link over the whole card so any click opens the detail page. */
.product-link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.product-link:focus-visible {
  outline: none;
}

.product-card:has(.product-link:focus-visible) {
  outline: 2px solid var(--color-link);
  outline-offset: 2px;
}

.product-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.5rem;
  margin-bottom: 0.5rem;
}

.current-price {
  font-size: 1.3rem;
  font-weight: bold;
  color: var(--color-price);
}

.original-price {
  font-size: 0.9rem;
  color: var(--color-text-subtle);
  text-decoration: line-through;
}

.product-brand {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  margin-bottom: 0.5rem;
}

.prime-info {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: var(--color-link);
  margin-bottom: 0.75rem;
}

.prime-icon {
  font-weight: bold;
}

.add-to-cart-btn {
  position: relative; /* above the stretched link */
  z-index: 1;
  margin-top: auto;
  width: 100%;
  padding: 0.5rem;
  background: var(--color-cta);
  color: var(--color-text);
  border: none;
  border-radius: var(--radius-pill);
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: var(--color-cta-hover);
}

.add-to-cart-btn:disabled {
  background: var(--color-disabled);
  cursor: not-allowed;
}
</style>
