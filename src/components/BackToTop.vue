<script setup lang="ts">
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <button type="button" class="back-to-top" @click="scrollToTop">↑ Back to top</button>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: var(--color-brand-muted);
  color: var(--color-on-brand);
  border: none;
  padding: 0.75rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font: inherit;
  font-size: 0.9rem;
  transition: background 0.3s;
  z-index: 100;
}

.back-to-top:hover,
.back-to-top:focus-visible {
  background: var(--color-brand-muted-hover);
}

@media (max-width: 768px) {
  .back-to-top {
    bottom: 1rem;
    right: 1rem;
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
  }
}
</style>
