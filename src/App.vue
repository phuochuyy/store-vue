<script setup lang="ts">
import AppHeader from '@/layout/AppHeader.vue'
import BackToTop from '@/components/BackToTop.vue'
</script>

<template>
  <AppHeader />
  <main id="main" class="app-main" tabindex="-1">
    <RouterView />
  </main>
  <BackToTop />
</template>

<style scoped>
.app-main {
  flex: 1;
  background: var(--color-page);
}

.app-main:focus {
  outline: none;
}
</style>
