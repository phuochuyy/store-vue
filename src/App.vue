<script setup lang="ts">
import AppHeader from '@/layout/AppHeader.vue'
import BackToTop from '@/components/BackToTop.vue'
</script>

<template>
  <AppHeader />
  <main class="app-main">
    <RouterView />
  </main>
  <BackToTop />
</template>

<style scoped>
.app-main {
  flex: 1;
  background: #eaeded;
}
</style>
