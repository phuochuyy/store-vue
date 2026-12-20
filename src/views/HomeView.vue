<script setup lang="ts">
import { usePageMeta } from '@/composables/usePageMeta'
import CategoryGrid from '@/features/products/components/CategoryGrid.vue'
import ProductSection from '@/features/products/components/ProductSection.vue'
import { toProductQuery } from '@/features/products/filters'
import { useProductsQuery } from '@/features/products/queries'

usePageMeta({})

// Three independent requests: each section loads, fails and retries on its own.
const deals = useProductsQuery({ deals: true, limit: 4 })
const electronics = useProductsQuery({ category: 'electronics', limit: 4 })
const featured = useProductsQuery({ limit: 8 })
</script>

<template>
  <div class="home">
    <section class="hero-section">
      <div class="hero-content">
        <h1>Big Year-End Sale</h1>
        <p>Up to 50% off on all products</p>
        <RouterLink :to="{ name: 'products' }" class="hero-button">Shop Now</RouterLink>
      </div>
    </section>

    <CategoryGrid />

    <ProductSection
      class="deals-section"
      title="Today's Deals"
      :products="deals.data.value"
      :status="deals.status.value"
      :loading="deals.isLoading.value"
      :see-all-to="{ name: 'products', query: toProductQuery({ deals: true }) }"
      @retry="deals.refetch()"
    />
    <ProductSection
      class="electronics-section"
      title="Electronics & Technology"
      :products="electronics.data.value"
      :status="electronics.status.value"
      :loading="electronics.isLoading.value"
      :see-all-to="{ name: 'products', query: toProductQuery({ category: 'electronics' }) }"
      @retry="electronics.refetch()"
    />
    <ProductSection
      class="featured-section"
      title="Featured Products"
      :products="featured.data.value"
      :status="featured.status.value"
      :loading="featured.isLoading.value"
      :see-all-to="{ name: 'products' }"
      @retry="featured.refetch()"
    />
  </div>
</template>

<style scoped>
.hero-section {
  height: 300px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-brand-alt);
  color: var(--color-on-brand);
}

.hero-content {
  text-align: center;
}

.hero-content h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.hero-content p {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.hero-button {
  display: inline-block;
  padding: 1rem 2rem;
  background: var(--color-accent);
  color: var(--color-on-accent);
  border-radius: 5px;
  font-size: 1.1rem;
  font-weight: bold;
  text-decoration: none;
  transition: background 0.3s;
}

.hero-button:hover {
  background: var(--color-accent-hover);
}

@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 1.5rem;
  }

  .hero-content p {
    font-size: 1rem;
  }
}
</style>
