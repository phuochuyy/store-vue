<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore } from '@/features/cart/store'
import { formatPrice } from '@/utils/format'
import type { Product } from '../types'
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
      <img :src="product.image" :alt="product.name" class="product-image" loading="lazy" />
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
        <span class="prime-icon">✓</span>
        Free shipping
      </div>

      <button
        type="button"
        class="add-to-cart-btn"
        :disabled="!canAdd"
        @click="cart.add(product)"
      >
        {{ buttonLabel }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.product-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
  background: #f8f8f8;
}

.product-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.prime-badge {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: #ff9900;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: bold;
}

.discount-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: #e74c3c;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: bold;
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
  color: #333;
  margin: 0 0 0.5rem 0;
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
  outline: 2px solid #0066c0;
  outline-offset: 2px;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.current-price {
  font-size: 1.3rem;
  font-weight: bold;
  color: #b12704;
}

.original-price {
  font-size: 0.9rem;
  color: #888;
  text-decoration: line-through;
}

.product-brand {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.prime-info {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: #0066c0;
  margin-bottom: 0.75rem;
}

.prime-icon {
  color: #ff9900;
  font-weight: bold;
}

.add-to-cart-btn {
  position: relative; /* above the stretched link */
  z-index: 1;
  margin-top: auto;
  width: 100%;
  padding: 0.5rem;
  background: #ffd814;
  border: none;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: #f7ca00;
}

.add-to-cart-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>

