<script setup lang="ts">
import { usePageMeta } from '@/composables/usePageMeta'

usePageMeta({ title: 'Page not found', noindex: true })
</script>

<template>
  <div class="not-found container">
    <h1>Page not found</h1>
    <p>The page you are looking for does not exist.</p>
    <RouterLink :to="{ name: 'home' }">Back to home</RouterLink>
  </div>
</template>

<style scoped>
.not-found {
  padding-top: 4rem;
  padding-bottom: 4rem;
  text-align: center;
}

.not-found h1 {
  margin-bottom: 0.5rem;
}

.not-found p {
  margin-bottom: 1rem;
  color: var(--color-text-muted);
}

.not-found a {
  color: var(--color-link);
}
</style>
