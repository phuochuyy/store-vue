<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { Bars3Icon, MagnifyingGlassIcon, ShoppingCartIcon } from '@heroicons/vue/24/outline'
import { APP_CONFIG } from '@/config/app'
import { useCartStore } from '@/features/cart/store'
import { CATEGORIES } from '@/features/products/categories'
import { parseProductFilters, toProductQuery } from '@/features/products/filters'

const { brand } = APP_CONFIG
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

  return router.push({
    name: 'products',
    query: toProductQuery({ search, category: searchCategory.value }),
  })
}
</script>

<template>
  <header class="header">
    <a href="#main" class="skip-link">Skip to content</a>

    <!-- Top bar -->
    <div class="header-top">
      <div class="container">
        <div class="header-top-left">
          <span class="logo-text">{{ brand }}</span>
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
            <span class="logo-text-large">{{ brand }}</span>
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
              :placeholder="`Search ${brand}`"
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
    <nav class="nav-bar" aria-label="Main">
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
  background: var(--color-brand);
  color: var(--color-on-brand);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.skip-link {
  position: absolute;
  left: 1rem;
  top: -3rem;
  padding: 0.5rem 1rem;
  background: var(--color-surface);
  color: var(--color-link);
  border-radius: var(--radius-md);
  z-index: 1001;
}

.skip-link:focus {
  top: 0.5rem;
}

.header-top {
  background: var(--color-brand-alt);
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
  color: var(--color-accent);
}

.header-top-right {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.top-link {
  color: var(--color-on-brand);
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
  color: var(--color-on-brand);
  text-decoration: none;
  position: relative;
  padding: 0.5rem;
  border-radius: var(--radius-sm);
}

.cart-link:hover {
  outline: 1px solid var(--color-on-brand);
}

.cart-icon {
  width: 1.5rem;
  height: 1.5rem;
}

.cart-count {
  background: var(--color-accent);
  color: var(--color-on-accent);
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
  color: var(--color-accent);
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
  background: var(--color-input-addon);
  border: none;
  border-radius: var(--radius-md) 0 0 var(--radius-md);
  padding: 0 0.75rem;
  font-size: 0.85rem;
  color: var(--color-text);
  cursor: pointer;
  border-right: 1px solid var(--color-border);
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  padding: 0 1rem;
  font-size: 1rem;
}

.search-input:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: -2px;
}

.search-button {
  background: var(--color-accent);
  color: inherit;
  border: none;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  padding: 0 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--color-on-accent);
}

.search-button:hover {
  background: var(--color-accent-hover);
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
  border-radius: var(--radius-sm);
}

.account-menu:hover {
  outline: 1px solid var(--color-on-brand);
}

.account-label {
  font-size: 0.75rem;
  color: var(--color-on-brand-muted);
}

.account-title {
  font-size: 0.9rem;
  font-weight: bold;
}

.nav-bar {
  background: var(--color-brand-alt);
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
  color: var(--color-on-brand);
  padding: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
  border-radius: var(--radius-sm);
}

.menu-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.nav-menu-btn:hover {
  outline: 1px solid var(--color-on-brand);
}

.nav-link {
  color: var(--color-on-brand);
  text-decoration: none;
  padding: 0.5rem;
  font-size: 0.9rem;
  white-space: nowrap;
  border-radius: var(--radius-sm);
}

.nav-link:hover {
  outline: 1px solid var(--color-on-brand);
}

@media (max-width: 768px) {
  /* Keep only the cart in the top bar; the other links do not fit. */
  .top-link {
    display: none;
  }

  /* The large logo is enough on small screens. */
  .header-top-left {
    visibility: hidden;
  }

  /* Logo and account on the first row, the search box on a full-width row below. */
  .header-main .container {
    flex-wrap: wrap;
    row-gap: 0.5rem;
  }

  .search-container {
    order: 3;
    flex-basis: 100%;
    max-width: 100%;
    margin: 0;
  }

  .search-category {
    max-width: 6.5rem;
  }

  .search-button {
    padding: 0 1rem;
  }

  .nav-bar .container {
    overflow: hidden;
  }

  .nav-left {
    min-width: 0;
    overflow-x: auto;
  }
}
</style>
