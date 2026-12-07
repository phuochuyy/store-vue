<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProductsStore } from '@/features/products/store'
import { useCartStore } from '@/features/cart/store'
import { findCategory } from '@/features/products/categories'
import { toProductQuery } from '@/features/products/filters'
import ProductRating from '@/features/products/components/ProductRating.vue'
import { formatPrice } from '@/utils/format'

const props = defineProps<{
  id: number
}>()

const productStore = useProductsStore()
const cart = useCartStore()
const { loading, error } = storeToRefs(productStore)

const product = computed(() => productStore.getProductById(props.id))
const categoryName = computed(() => {
  const id = product.value?.category
  return findCategory(id)?.name ?? id
})

onMounted(() => {
  productStore.fetchProducts()
})
</script>

<template>
  <div class="product-detail container">
    <div v-if="loading" class="status">Loading...</div>
    <div v-else-if="error" class="status error" role="alert">
      <p>Could not load the product: {{ error }}</p>
      <button type="button" @click="productStore.fetchProducts({ force: true })">Retry</button>
    </div>
    <div v-else-if="!product" class="status not-found">
      <h1>Product not found</h1>
      <RouterLink :to="{ name: 'products' }">Browse all products</RouterLink>
    </div>

    <article v-else class="detail">
      <nav class="breadcrumb">
        <RouterLink :to="{ name: 'products' }">Products</RouterLink>
        ›
        <RouterLink
          :to="{ name: 'products', query: toProductQuery({ category: product.category }) }"
        >
          {{ categoryName }}
        </RouterLink>
      </nav>

      <div class="detail-body">
        <div class="detail-image">
          <img :src="product.image" :alt="product.name" />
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
          <p v-if="cart.quantityOf(product.id) > 0" class="in-cart">
            In your cart: {{ cart.quantityOf(product.id) }}
          </p>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.product-detail {
  padding-top: 1.5rem;
  padding-bottom: 2rem;
}

.status {
  background: white;
  padding: 3rem;
  text-align: center;
  color: #666;
}

.status h1,
.status p {
  margin-bottom: 1rem;
}

.status a,
.breadcrumb a {
  color: #0066c0;
}

.error {
  color: #b12704;
}

.detail {
  background: white;
  padding: 1.5rem;
}

.breadcrumb {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 1rem;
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
  background: #f8f8f8;
  min-height: 300px;
}

.detail-image img {
  max-width: 100%;
  max-height: 450px;
  object-fit: contain;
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
  color: #666;
}

.price {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
}

.current-price {
  font-size: 1.75rem;
  font-weight: bold;
  color: #b12704;
}

.original-price {
  color: #888;
  text-decoration: line-through;
}

.discount {
  color: #e74c3c;
  font-weight: bold;
}

.stock {
  color: #007600;
  font-weight: 500;
}

.stock.out-of-stock {
  color: #b12704;
}

.prime {
  color: #0066c0;
}

.add-to-cart-btn {
  max-width: 300px;
  padding: 0.75rem;
  background: #ffd814;
  border: none;
  border-radius: 20px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: #f7ca00;
}

.add-to-cart-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.in-cart {
  font-size: 0.9rem;
  color: #666;
}

@media (max-width: 768px) {
  .detail-body {
    grid-template-columns: 1fr;
  }
}
</style>
