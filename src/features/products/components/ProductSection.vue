<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { Product } from '../types'
import ProductGrid from './ProductGrid.vue'

defineProps<{
  title: string
  products: readonly Product[]
  loading?: boolean
  seeAllTo?: RouteLocationRaw
}>()
</script>

<template>
  <section class="product-section">
    <div class="container">
      <div class="section-header">
        <h2>{{ title }}</h2>
        <RouterLink v-if="seeAllTo" :to="seeAllTo" class="see-all">See all</RouterLink>
      </div>
      <div v-if="loading" class="loading">Loading...</div>
      <ProductGrid v-else :products="products" />
    </div>
  </section>
</template>

<style scoped>
.product-section {
  background: white;
  padding: 2rem 0;
  margin-bottom: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  font-size: 1.5rem;
  color: #333;
}

.see-all {
  color: #0066c0;
  text-decoration: none;
  font-size: 0.9rem;
}

.see-all:hover {
  text-decoration: underline;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: #666;
}
</style>
