<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  rating: number
  reviewCount: number
}>()

const filledStars = computed(() => Math.round(props.rating))
</script>

<template>
  <div class="product-rating">
    <span class="stars" role="img" :aria-label="`Rated ${rating} out of 5`">
      <span v-for="i in 5" :key="i" aria-hidden="true">{{ i <= filledStars ? '★' : '☆' }}</span>
    </span>
    <span class="rating-text">{{ rating }} ({{ reviewCount }})</span>
  </div>
</template>

<style scoped>
.product-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stars {
  color: var(--color-accent);
  font-size: 0.9rem;
}

.rating-text {
  font-size: 0.85rem;
  color: var(--color-link);
}
</style>
