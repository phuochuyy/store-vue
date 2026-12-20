<script setup lang="ts">
import { CATEGORIES } from '../categories'
import { toProductQuery } from '../filters'
</script>

<template>
  <section class="categories-section" aria-labelledby="categories-heading">
    <div class="container">
      <h2 id="categories-heading" class="sr-only">Shop by category</h2>
      <ul class="categories-grid">
        <li v-for="category in CATEGORIES" :key="category.id">
          <RouterLink
            :to="{ name: 'products', query: toProductQuery({ category: category.id }) }"
            class="category-card"
          >
            <component :is="category.icon" class="category-icon" aria-hidden="true" />
            <span class="category-name">{{ category.name }}</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.categories-section {
  background: var(--color-surface);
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
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: inherit;
  text-decoration: none;
  transition: all 0.2s;
}

.category-card:hover,
.category-card:focus-visible {
  box-shadow: var(--shadow-raised-sm);
  transform: translateY(-2px);
}

.category-icon {
  display: block;
  width: 2.5rem;
  height: 2.5rem;
  margin: 0 auto 0.5rem;
  color: var(--color-brand-alt);
}

.category-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text);
}

@media (max-width: 768px) {
  .categories-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
</style>
