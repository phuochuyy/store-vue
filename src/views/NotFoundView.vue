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
  color: #666;
}

.not-found a {
  color: #0066c0;
}
</style>
