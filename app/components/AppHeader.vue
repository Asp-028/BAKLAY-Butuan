<script setup lang="ts">
const route = useRoute()
const links = [
  { label: 'Home', to: '/' },
  { label: 'Explore', to: '/explore' },
  { label: 'Community', to: '/community' }
]
const menuOpen = ref(false)
</script>

<template>
  <header class="site-header">
    <NuxtLink to="/" class="brand" aria-label="Baklay Butuan home">
      <span class="brand-mark">B</span>
      <span class="brand-name">baklay<span>butuan</span></span>
    </NuxtLink>
    <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-label="Toggle navigation" @click="menuOpen = !menuOpen">
      <span></span><span></span><span></span>
    </button>
    <nav class="main-nav" :class="{ 'is-open': menuOpen }" aria-label="Main navigation">
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to" :class="{ active: route.path === link.to }" @click="menuOpen = false">{{ link.label }}</NuxtLink>
    </nav>
    <div class="header-actions">
      <NuxtLink to="/login" class="login-link">Log in</NuxtLink>
      <NuxtLink to="/register" class="button button-small">Get started <span>↗</span></NuxtLink>
    </div>
  </header>
</template>
