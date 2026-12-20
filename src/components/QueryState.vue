<script setup lang="ts">
/**
 * Shows loading, error (with Retry) and empty states for data loaded from the API,
 * and the default slot once there is data.
 */
withDefaults(
  defineProps<{
    status: 'pending' | 'error' | 'success'
    /** True while a retry or refetch is in flight. */
    loading?: boolean
    empty?: boolean
    errorMessage?: string
    emptyMessage?: string
  }>(),
  {
    loading: false,
    empty: false,
    errorMessage: 'Could not load the data. Please try again.',
    emptyMessage: 'Nothing to show yet.',
  },
)

defineEmits<{ retry: [] }>()
</script>

<template>
  <div v-if="status === 'pending'" class="status-panel" role="status">Loading...</div>
  <div v-else-if="status === 'error'" class="status-panel status-panel--error" role="alert">
    <p>{{ errorMessage }}</p>
    <button type="button" class="button-secondary" :disabled="loading" @click="$emit('retry')">
      {{ loading ? 'Retrying...' : 'Retry' }}
    </button>
  </div>
  <div v-else-if="empty" class="status-panel">
    <slot name="empty">
      <p>{{ emptyMessage }}</p>
    </slot>
  </div>
  <slot v-else />
</template>
