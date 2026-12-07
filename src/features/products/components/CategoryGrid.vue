<script setup lang="ts">
import { CATEGORIES } from '../categories'
import { toProductQuery } from '../filters'
</script>

<template>
  <section class="categories-section">
    <div class="container">
      <ul class="categories-grid">
        <li v-for="category in CATEGORIES" :key="category.id">
          <RouterLink
            :to="{ name: 'products', query: toProductQuery({ category: category.id }) }"
            class="category-card"
          >
            <component :is="category.icon" class="category-icon" aria-hidden="true" />
            <h3>{{ category.name }}</h3>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.categories-section {
  background: white;
  padding: 2rem 0;
  margin-bottom: 1rem;
}

.categories-grid {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 1rem;
}

.category-card {
  display: block;
  height: 100%;
  text-align: center;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
  color: inherit;
  text-decoration: none;
  transition: all 0.2s;
}

.category-card:hover,
.category-card:focus-visible {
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
}

@media (max-width: 768px) {
  .categories-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
</style>
