<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { PhotoIcon } from '@heroicons/vue/24/outline'
import { imageSrcset, imageUrl } from '@/utils/image'

const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    /** Intrinsic size, so the browser reserves space before the image loads. */
    width: number
    height: number
    /** The `sizes` attribute, e.g. "(max-width: 768px) 50vw, 250px". */
    sizes?: string
    /** Use "eager" for the main image above the fold. */
    loading?: 'lazy' | 'eager'
  }>(),
  { sizes: undefined, loading: 'lazy' },
)

const failed = ref(false)
watch(
  () => props.src,
  () => (failed.value = false),
)

const resizedSrc = computed(() => imageUrl(props.src, props.width))
const srcset = computed(() => imageSrcset(props.src, props.width))
</script>

<template>
  <div
    v-if="failed"
    class="image-fallback"
    role="img"
    :aria-label="alt"
    :style="{ aspectRatio: `${width} / ${height}` }"
  >
    <PhotoIcon class="image-fallback-icon" aria-hidden="true" />
  </div>
  <img
    v-else
    :src="resizedSrc"
    :srcset="srcset"
    :sizes="srcset ? sizes : undefined"
    :alt="alt"
    :width="width"
    :height="height"
    :loading="loading"
    :fetchpriority="loading === 'eager' ? 'high' : undefined"
    decoding="async"
    class="product-image"
    @error="failed = true"
  />
</template>

<style scoped>
.product-image {
  max-width: 100%;
  max-height: 100%;
  height: auto;
  object-fit: contain;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-height: 100%;
  background: var(--color-surface-muted);
  color: var(--color-text-subtle);
}

.image-fallback-icon {
  width: 3rem;
  height: 3rem;
}
</style>
