<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useProductsStore } from '@/features/products/store'
import { filterProducts, parseProductFilters } from '@/features/products/filters'
import { findCategory } from '@/features/products/categories'
import ProductGrid from '@/features/products/components/ProductGrid.vue'

const route = useRoute()
const productStore = useProductsStore()
const { products, loading, error } = storeToRefs(productStore)

const filters = computed(() => parseProductFilters(route.query))
const results = computed(() => filterProducts(products.value, filters.value))

const title = computed(() => {
  const { search, category, deals } = filters.value
  if (search) return `Results for "${search}"`
  if (category) return findCategory(category)?.name ?? category
  if (deals) return "Today's Deals"
  return 'All Products'
})

onMounted(() => {
  productStore.fetchProducts()
})
</script>

<template>
  <div class="product-list container">
    <header class="list-header">
      <h1>{{ title }}</h1>
      <p v-if="!loading && !error" class="result-count">
        {{ results.length }} {{ results.length === 1 ? 'result' : 'results' }}
      </p>
    </header>

    <div v-if="loading" class="status">Loading...</div>
    <div v-else-if="error" class="status error" role="alert">
      <p>Could not load products: {{ error }}</p>
      <button type="button" @click="productStore.fetchProducts({ force: true })">Retry</button>
    </div>
    <div v-else-if="results.length === 0" class="status empty">
      <p>No products match your search.</p>
      <RouterLink :to="{ name: 'products' }">Browse all products</RouterLink>
    </div>
    <ProductGrid v-else :products="results" />
  </div>
</template>

<style scoped>
.product-list {
  padding-top: 1.5rem;
  padding-bottom: 2rem;
}

.list-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.list-header h1 {
  font-size: 1.5rem;
}

.result-count {
  color: #666;
  font-size: 0.9rem;
}

.status {
  background: white;
  padding: 3rem;
  text-align: center;
  color: #666;
}

.status p {
  margin-bottom: 1rem;
}

.status a {
  color: #0066c0;
}

.error {
  color: #b12704;
}
</style>
