<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProductsStore } from '@/features/products/store'
import { toProductQuery } from '@/features/products/filters'
import CategoryGrid from '@/features/products/components/CategoryGrid.vue'
import ProductSection from '@/features/products/components/ProductSection.vue'

const productStore = useProductsStore()
const { dealsProducts, electronicsProducts, featuredProducts, loading, error } =
  storeToRefs(productStore)

onMounted(() => {
  productStore.fetchProducts()
})
</script>

<template>
  <div class="home">
    <section class="hero-section">
      <div class="hero-content">
        <h2>Big Year-End Sale</h2>
        <p>Up to 50% off on all products</p>
        <RouterLink :to="{ name: 'products' }" class="hero-button">Shop Now</RouterLink>
      </div>
    </section>

    <CategoryGrid />

    <div v-if="error" class="error-banner container" role="alert">
      <span>Could not load products: {{ error }}</span>
      <button type="button" @click="productStore.fetchProducts({ force: true })">Retry</button>
    </div>

    <template v-else>
      <ProductSection
        class="deals-section"
        title="Today's Deals"
        :products="dealsProducts"
        :loading="loading"
        :see-all-to="{ name: 'products', query: toProductQuery({ deals: true }) }"
      />
      <ProductSection
        class="electronics-section"
        title="Electronics & Technology"
        :products="electronicsProducts"
        :loading="loading"
        :see-all-to="{ name: 'products', query: toProductQuery({ category: 'electronics' }) }"
      />
      <ProductSection
        class="featured-section"
        title="Featured Products"
        :products="featuredProducts"
        :loading="loading"
        :see-all-to="{ name: 'products' }"
      />
    </template>
  </div>
</template>

<style scoped>
.hero-section {
  height: 300px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #232f3e;
  color: white;
}

.hero-content {
  text-align: center;
}

.hero-content h2 {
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
  background: #ff9900;
  color: white;
  border-radius: 5px;
  font-size: 1.1rem;
  font-weight: bold;
  text-decoration: none;
  transition: background 0.3s;
}

.hero-button:hover {
  background: #e68900;
}

.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  background: #fdecea;
  color: #b12704;
}

.error-banner button {
  padding: 0.4rem 1rem;
  cursor: pointer;
}

@media (max-width: 768px) {
  .hero-content h2 {
    font-size: 1.5rem;
  }

  .hero-content p {
    font-size: 1rem;
  }
}
</style>
