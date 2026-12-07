<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { Bars3Icon, MagnifyingGlassIcon, ShoppingCartIcon } from '@heroicons/vue/24/outline'
import { useCartStore } from '@/features/cart/store'
import { CATEGORIES } from '@/features/products/categories'
import { parseProductFilters, toProductQuery } from '@/features/products/filters'

const route = useRoute()
const router = useRouter()
const { count: cartCount } = storeToRefs(useCartStore())

const searchQuery = ref('')
const searchCategory = ref('')

// Keep the search box in step with the URL, e.g. after back/forward navigation.
watch(
  () => route.query,
  (query) => {
    const filters = parseProductFilters(query)
    searchQuery.value = filters.search ?? ''
    searchCategory.value = filters.category ?? ''
  },
  { immediate: true },
)

function handleSearch() {
  const search = searchQuery.value.trim()
  if (!search && !searchCategory.value) return

  router.push({
    name: 'products',
    query: toProductQuery({ search, category: searchCategory.value }),
  })
}
</script>

<template>
  <header class="header">
    <!-- Top bar -->
    <div class="header-top">
      <div class="container">
        <div class="header-top-left">
          <span class="logo-text">amazon</span>
        </div>
        <div class="header-top-right">
          <a href="#" class="top-link">Deliver to</a>
          <a href="#" class="top-link">Account & Lists</a>
          <a href="#" class="top-link">Returns</a>
          <a href="#" class="top-link">Orders</a>
          <a href="#" class="cart-link" :aria-label="`Cart, ${cartCount} items`">
            <ShoppingCartIcon class="cart-icon" aria-hidden="true" />
            <span class="cart-text">Cart</span>
            <span v-if="cartCount > 0" class="cart-count">{{ cartCount }}</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Main header with search -->
    <div class="header-main">
      <div class="container">
        <div class="logo">
          <RouterLink :to="{ name: 'home' }" class="logo-link">
            <span class="logo-text-large">amazon</span>
          </RouterLink>
        </div>

        <div class="search-container">
          <form class="search-form" role="search" @submit.prevent="handleSearch">
            <label class="sr-only" for="search-category">Category</label>
            <select id="search-category" v-model="searchCategory" class="search-category">
              <option value="">All</option>
              <option v-for="category in CATEGORIES" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
            <label class="sr-only" for="search-input">Search</label>
            <input
              id="search-input"
              v-model="searchQuery"
              type="search"
              class="search-input"
              placeholder="Search Amazon"
            />
            <button type="submit" class="search-button" aria-label="Search">
              <MagnifyingGlassIcon class="search-icon" aria-hidden="true" />
            </button>
          </form>
        </div>

        <div class="header-actions">
          <div class="account-menu">
            <span class="account-label">Hello, Sign in</span>
            <span class="account-title">Account & Lists</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation bar -->
    <nav class="nav-bar">
      <div class="container">
        <div class="nav-left">
          <button type="button" class="nav-menu-btn">
            <Bars3Icon class="menu-icon" aria-hidden="true" />
            <span>All</span>
          </button>
          <a href="#" class="nav-link">Best Sellers</a>
          <a href="#" class="nav-link">New Releases</a>
          <RouterLink
            :to="{ name: 'products', query: toProductQuery({ deals: true }) }"
            class="nav-link"
          >
            Today's Deals
          </RouterLink>
          <a href="#" class="nav-link">Customer Service</a>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.header {
  background: #131921;
  color: white;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-top {
  background: #232f3e;
  padding: 0.5rem 0;
  font-size: 0.85rem;
}

.container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-top-left .logo-text {
  font-size: 1.2rem;
  font-weight: bold;
  color: #ff9900;
}

.header-top-right {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.top-link {
  color: white;
  text-decoration: none;
  white-space: nowrap;
}

.top-link:hover {
  text-decoration: underline;
}

.cart-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  text-decoration: none;
  position: relative;
  padding: 0.5rem;
  border-radius: 3px;
}

.cart-link:hover {
  outline: 1px solid white;
}

.cart-count {
  background: #ff9900;
  color: #131921;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: bold;
  position: absolute;
  top: 0;
  right: 0;
}

.header-main {
  padding: 0.75rem 0;
  display: flex;
  align-items: center;
}

.logo {
  margin-right: 1rem;
}

.logo-link {
  text-decoration: none;
}

.logo-text-large {
  font-size: 1.5rem;
  font-weight: bold;
  color: #ff9900;
  letter-spacing: -1px;
}

.search-container {
  flex: 1;
  max-width: 800px;
  margin: 0 1rem;
}

.search-form {
  display: flex;
  width: 100%;
  height: 40px;
}

.search-category {
  background: #f3f3f3;
  border: none;
  border-radius: 4px 0 0 4px;
  padding: 0 0.75rem;
  font-size: 0.85rem;
  color: #333;
  cursor: pointer;
  border-right: 1px solid #ddd;
}

.search-input {
  flex: 1;
  border: none;
  padding: 0 1rem;
  font-size: 1rem;
  outline: none;
}

.search-button {
  background: #ff9900;
  color: inherit;
  border: none;
  border-radius: 0 4px 4px 0;
  padding: 0 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: #131921;
}

.search-button:hover {
  background: #e68900;
}

.header-actions {
  display: flex;
  align-items: center;
}

.account-menu {
  display: flex;
  flex-direction: column;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 3px;
}

.account-menu:hover {
  outline: 1px solid white;
}

.account-label {
  font-size: 0.75rem;
  color: #ccc;
}

.account-title {
  font-size: 0.9rem;
  font-weight: bold;
}

.nav-bar {
  background: #232f3e;
  padding: 0.5rem 0;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-menu-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: transparent;
  border: none;
  color: white;
  padding: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
  border-radius: 3px;
}

.menu-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.nav-menu-btn:hover {
  outline: 1px solid white;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem;
  font-size: 0.9rem;
  white-space: nowrap;
  border-radius: 3px;
}

.nav-link:hover {
  outline: 1px solid white;
}

@media (max-width: 768px) {
  .header-top-right {
    gap: 0.5rem;
    font-size: 0.75rem;
  }
  
  .search-container {
    max-width: 100%;
  }
  
  .nav-left {
    overflow-x: auto;
  }
}
</style>

