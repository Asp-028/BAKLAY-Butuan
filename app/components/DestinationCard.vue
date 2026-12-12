
<script setup lang="ts">
import type { Destination } from '~/types/destination'

defineProps<{
  destination: Destination
}>()
</script>

<template>
  <NuxtLink
    :to="`/destinations/${destination.id}`"
    class="destination-card"
  >
    <div class="destination-visual">
      <span class="visual-label">BUTUAN DESTINATION</span>
      <span class="visual-symbol">✳</span>
      <span class="rating">EXPLORE</span>
    </div>

    <div class="destination-info">
      <div>
        <h3>{{ destination.name }}</h3>
        <p>⌖ {{ destination.location }}</p>
      </div>
      <span class="card-arrow">↗</span>
    </div>
  </NuxtLink>
</template>