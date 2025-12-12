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
          <a href="#" class="cart-link">
            <ShoppingCartIcon class="cart-icon" />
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
          <router-link to="/" class="logo-link">
            <span class="logo-text-large">amazon</span>
          </router-link>
        </div>

        <div class="search-container">
          <div class="search-wrapper">
            <select class="search-category">
              <option>All</option>
              <option>Electronics</option>
              <option>Fashion</option>
              <option>Home & Kitchen</option>
              <option>Books</option>
            </select>
            <input
              type="text"
              v-model="searchQuery"
              @keyup.enter="handleSearch"
              class="search-input"
              placeholder="Search Amazon"
            />
            <button @click="handleSearch" class="search-button">
              <MagnifyingGlassIcon class="search-icon" />
            </button>
          </div>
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
          <button class="nav-menu-btn">
            <Bars3Icon class="menu-icon" />
            <span>All</span>
          </button>
          <a href="#" class="nav-link">Best Sellers</a>
          <a href="#" class="nav-link">New Releases</a>
          <a href="#" class="nav-link">Today's Deals</a>
          <a href="#" class="nav-link">Customer Service</a>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ShoppingCartIcon,
  MagnifyingGlassIcon,
  Bars3Icon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const searchQuery = ref('')
const cartCount = ref(0) // TODO: Get from cart store

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/products',
      query: { search: searchQuery.value }
    })
  }
}
</script>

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
  max-width: 1500px;
  margin: 0 auto;
  padding: 0 1rem;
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

.search-wrapper {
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

