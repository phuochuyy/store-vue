<script setup lang="ts">
import type { Product } from '../schemas'
import ProductCard from './ProductCard.vue'

defineProps<{
  products: readonly Product[]
}>()
</script>

<template>
  <div class="products-grid">
    <ProductCard v-for="product in products" :key="product.id" :product="product" />
  </div>
</template>

<style scoped>
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}

@media (max-width: 768px) {
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
