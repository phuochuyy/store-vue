<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import QueryState from '@/components/QueryState.vue'
import type { Product } from '../schemas'
import ProductGrid from './ProductGrid.vue'

defineProps<{
  title: string
  products: readonly Product[] | undefined
  status: 'pending' | 'error' | 'success'
  loading?: boolean
  seeAllTo?: RouteLocationRaw
}>()

defineEmits<{ retry: [] }>()
</script>

<template>
  <section class="product-section">
    <div class="container">
      <div class="section-header">
        <h2>{{ title }}</h2>
        <RouterLink v-if="seeAllTo" :to="seeAllTo" class="see-all">See all</RouterLink>
      </div>
      <QueryState
        :status="status"
        :loading="loading"
        :empty="!products?.length"
        error-message="Could not load products. Please try again."
        empty-message="No products here yet."
        @retry="$emit('retry')"
      >
        <ProductGrid :products="products ?? []" />
      </QueryState>
    </div>
  </section>
</template>

<style scoped>
.product-section {
  background: var(--color-surface);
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
  color: var(--color-text);
}

.see-all {
  color: var(--color-link);
  text-decoration: none;
  font-size: 0.9rem;
}

.see-all:hover {
  text-decoration: underline;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: var(--color-text-muted);
}
</style>
