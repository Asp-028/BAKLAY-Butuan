<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; description?: string; linkText?: string; linkTo?: string }>()
</script>
<template>
  <div class="section-heading">
    <div><p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p><h2>{{ title }}</h2><p v-if="description" class="section-description">{{ description }}</p></div>
    <NuxtLink v-if="linkText && linkTo" :to="linkTo" class="text-link">{{ linkText }} <span>↗</span></NuxtLink>
  </div>
</template>
