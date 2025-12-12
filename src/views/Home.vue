<template>
  <div class="home">
    <!-- Hero Banner/Carousel -->
    <section class="hero-section">
      <div class="hero-carousel">
        <div class="hero-slide active">
          <div class="hero-content">
            <h2>Big Year-End Sale</h2>
            <p>Up to 50% off on all products</p>
            <button class="hero-button">Shop Now</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Product Categories -->
    <section class="categories-section">
      <div class="container">
        <div class="categories-grid">
          <div
            v-for="category in categories"
            :key="category.id"
            class="category-card"
          >
            <component :is="category.icon" class="category-icon" />
            <h3>{{ category.name }}</h3>
          </div>
        </div>
      </div>
    </section>

    <!-- Deals of the Day -->
    <section class="deals-section">
      <div class="container">
        <div class="section-header">
          <h2>Today's Deals</h2>
          <a href="#" class="see-all">See all</a>
        </div>
        <div v-if="loading" class="loading">Loading...</div>
        <div v-else class="products-grid">
          <ProductCard
            v-for="product in dealsProducts"
            :key="product.id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- Electronics Section -->
    <section class="electronics-section">
      <div class="container">
        <div class="section-header">
          <h2>Electronics & Technology</h2>
          <a href="#" class="see-all">See all</a>
        </div>
        <div v-if="loading" class="loading">Loading...</div>
        <div v-else class="products-grid">
          <ProductCard
            v-for="product in electronicsProducts"
            :key="product.id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="featured-section">
      <div class="container">
        <div class="section-header">
          <h2>Featured Products</h2>
          <a href="#" class="see-all">See all</a>
        </div>
        <div v-if="loading" class="loading">Loading...</div>
        <div v-else class="products-grid">
          <ProductCard
            v-for="product in featuredProducts"
            :key="product.id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- Back to top -->
    <div class="back-to-top" @click="scrollToTop">
      ↑ Back to top
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useProductsStore } from '@/stores/modules/products'
import { storeToRefs } from 'pinia'
import ProductCard from '@/components/product/ProductCard.vue'
import {
  DevicePhoneMobileIcon,
  ShoppingBagIcon,
  HomeIcon,
  BookOpenIcon,
  TrophyIcon,
  SparklesIcon,
  PuzzlePieceIcon,
  TruckIcon
} from '@heroicons/vue/24/outline'

const productStore = useProductsStore()
const { dealsProducts, electronicsProducts, featuredProducts, loading } = storeToRefs(productStore)

const categories = [
  { id: 'electronics', name: 'Electronics', icon: DevicePhoneMobileIcon },
  { id: 'clothing', name: 'Fashion', icon: ShoppingBagIcon },
  { id: 'home', name: 'Home & Kitchen', icon: HomeIcon },
  { id: 'books', name: 'Books', icon: BookOpenIcon },
  { id: 'sports', name: 'Sports', icon: TrophyIcon },
  { id: 'beauty', name: 'Beauty', icon: SparklesIcon },
  { id: 'toys', name: 'Toys', icon: PuzzlePieceIcon },
  { id: 'automotive', name: 'Automotive', icon: TruckIcon }
]

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  productStore.fetchProducts()
})
</script>

<style scoped>
.home {
  background: #eaeded;
  min-height: 100vh;
}

.hero-section {
  margin-bottom: 1rem;
}

.hero-carousel {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
  background: #232f3e;
}

.hero-slide {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.hero-content {
  text-align: center;
  z-index: 1;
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
  padding: 1rem 2rem;
  background: #ff9900;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s;
}

.hero-button:hover {
  background: #e68900;
}

.categories-section {
  background: white;
  padding: 2rem 0;
  margin-bottom: 1rem;
}

.container {
  max-width: 1500px;
  margin: 0 auto;
  padding: 0 1rem;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 1rem;
}

.category-card {
  text-align: center;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.category-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.category-icon {
  width: 2.5rem;
  height: 2.5rem;
  margin: 0 auto 0.5rem;
  color: #232f3e;
}

.category-card h3 {
  font-size: 0.9rem;
  color: #333;
  margin: 0;
}

.deals-section,
.electronics-section,
.featured-section {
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
  margin: 0;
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

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}

.back-to-top {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: #37475a;
  color: white;
  padding: 0.75rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.3s;
  z-index: 100;
}

.back-to-top:hover {
  background: #485769;
}

@media (max-width: 768px) {
  .hero-content h2 {
    font-size: 1.5rem;
  }
  
  .hero-content p {
    font-size: 1rem;
  }
  
  .categories-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .back-to-top {
    bottom: 1rem;
    right: 1rem;
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
  }
}
</style>

