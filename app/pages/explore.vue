<script setup lang="ts">
import { useDestinationStore } from '~/stores/destination'
const store = useDestinationStore()
const route = useRoute()
const search = ref(String(route.query.q || ''))
const category = ref(String(route.query.category || 'All'))
const categories = ['All', 'Nature', 'Heritage', 'Museum', 'Food & Cafés', 'Culture']
const results = computed(() => store.destinations.filter(d => {
  const matchesSearch = `${d.name} ${d.location} ${d.description}`.toLowerCase().includes(search.value.toLowerCase())
  const matchesCategory = category.value === 'All' || d.category.toLowerCase() === category.value.toLowerCase()
  return matchesSearch && matchesCategory
}))
onMounted(() => { if (!store.destinations.length) store.fetchDestinations() })
</script>
<template>
  <div class="page-wrap content-wrap">
    <p class="eyebrow">THE CITY IS YOURS TO DISCOVER</p><h1 class="page-title">Explore <em>Butuan.</em></h1>
    <p class="page-lead">Find somewhere new, revisit a favorite, or follow a story you've never heard.</p>
    <div class="explore-controls"><label class="explore-search"><span>⌕</span><input v-model="search" placeholder="Search places, locations, or experiences" aria-label="Search places"></label><div class="filter-row"><button v-for="item in categories" :key="item" :class="{ selected: category === item }" @click="category = item">{{ item }}</button></div></div>
    <p class="results-count">{{ results.length }} {{ results.length === 1 ? 'place' : 'places' }} to discover</p>
    <div v-if="store.loading" class="loading-note">Loading destinations…</div>
    <div v-else-if="results.length" class="destination-grid"><DestinationCard v-for="place in results" :key="place.id" :destination="place" /></div>
    <div v-else class="empty-featured"><h2>No places found just yet.</h2><p>Try another search or choose a different category.</p><button class="text-link" @click="search = ''; category = 'All'">Clear filters ↗</button></div>
  </div>
</template>
