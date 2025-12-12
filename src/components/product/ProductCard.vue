<template>
  <div class="product-card" @click="goToDetail">
    <div class="product-image-container">
      <img :src="product.image" :alt="product.name" class="product-image" />
      <div v-if="product.isPrime" class="prime-badge">Prime</div>
      <div v-if="product.discount" class="discount-badge">
        -{{ product.discount }}%
      </div>
    </div>
    
    <div class="product-info">
      <h3 class="product-name" :title="product.name">{{ product.name }}</h3>
      
      <div class="product-rating" v-if="product.rating">
        <div class="stars">
          <span v-for="i in 5" :key="i" class="star">
            {{ i <= Math.round(product.rating) ? '★' : '☆' }}
          </span>
        </div>
        <span class="rating-text">
          {{ product.rating }} ({{ product.reviewCount }})
        </span>
      </div>
      
      <div class="product-price">
        <span class="current-price">{{ formatPrice(product.price) }}</span>
        <span v-if="product.originalPrice" class="original-price">
          {{ formatPrice(product.originalPrice) }}
        </span>
      </div>
      
      <div v-if="product.brand" class="product-brand">
        Brand: {{ product.brand }}
      </div>
      
      <div v-if="product.isPrime" class="prime-info">
        <span class="prime-icon">✓</span>
        Free shipping
      </div>
      
      <button 
        @click.stop="addToCart" 
        class="add-to-cart-btn"
        :disabled="product.stock === 0"
      >
        {{ product.stock > 0 ? 'Add to Cart' : 'Out of Stock' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Product } from '@/types'

interface Props {
  product: Product
}

const props = defineProps<Props>()
const router = useRouter()

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US').format(price) + ' VND'
}

const goToDetail = () => {
  router.push(`/products/${props.product.id}`)
}

const addToCart = () => {
  // TODO: Add to cart store
  console.log('Add to cart:', props.product.id)
}
</script>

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

.product-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.stars {
  color: #ff9900;
  font-size: 0.9rem;
}

.rating-text {
  font-size: 0.85rem;
  color: #0066c0;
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

