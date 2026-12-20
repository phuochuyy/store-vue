<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import QueryState from '@/components/QueryState.vue'
import { usePageMeta } from '@/composables/usePageMeta'
import ProductGrid from '@/features/products/components/ProductGrid.vue'
import { findCategory } from '@/features/products/categories'
import { parseProductFilters } from '@/features/products/filters'
import { useProductsQuery } from '@/features/products/queries'

const route = useRoute()

const filters = computed(() => parseProductFilters(route.query))
const { data: products, status, isLoading, refetch } = useProductsQuery(filters)

const title = computed(() => {
  const { search, category, deals } = filters.value
  if (search) return `Results for "${search}"`
  if (category) return findCategory(category)?.name ?? category
  if (deals) return "Today's Deals"
  return 'All Products'
})

const count = computed(() => products.value?.length ?? 0)

usePageMeta({
  title,
  // Search result pages are thin, near-duplicate content: keep them out of the index.
  noindex: () => Boolean(filters.value.search),
})
</script>

<template>
  <div class="product-list container">
    <header class="list-header">
      <h1>{{ title }}</h1>
      <p v-if="status === 'success'" class="result-count">
        {{ count }} {{ count === 1 ? 'result' : 'results' }}
      </p>
    </header>

    <QueryState
      :status="status"
      :loading="isLoading"
      :empty="count === 0"
      error-message="Could not load products. Please try again."
      @retry="refetch()"
    >
      <template #empty>
        <p>No products match your search.</p>
        <RouterLink :to="{ name: 'products' }">Browse all products</RouterLink>
      </template>
      <ProductGrid :products="products ?? []" />
    </QueryState>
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
  color: var(--color-text-muted);
  font-size: 0.9rem;
}
</style>
