
<script setup lang="ts">
import { useDestinationService } from '~/services/destination.service'

const { getDestinations } = useDestinationService()

const searchQuery = ref('')

const {
  data: destinations,
  pending,
  error
} = await useAsyncData('homepage-destinations', () => getDestinations())

const categories = [
  { name: 'Nature', icon: '⌁', note: 'Green escapes & outdoors' },
  { name: 'Heritage', icon: '⌂', note: 'Stories from the past' },
  { name: 'Food & Cafés', icon: '✳', note: 'Local flavors to try' },
  { name: 'Culture', icon: '◇', note: 'Art, people & traditions' }
]

const featured = computed(() => (destinations.value ?? []).slice(0, 3))

function searchPlaces() {
  navigateTo({
    path: '/explore',
    query: searchQuery.value ? { q: searchQuery.value } : {}
  })
}
</script>

<template>
  <div>
    <section class="hero">
      <div class="hero-texture"></div>

      <div class="hero-content">
        <p class="eyebrow hero-eyebrow">
          <span></span> YOUR CITY, YOUR NEXT STORY
        </p>

        <h1>Find your way<br>around <em>Butuan.</em></h1>

        <p class="hero-copy">
          From quiet riverside escapes to stories carved in history,
          discover the places that make this city feel like nowhere else.
        </p>

        <form class="hero-search" @submit.prevent="searchPlaces">
          <span class="search-icon">⌕</span>
          <input
            v-model="searchQuery"
            aria-label="Search destinations"
            placeholder="Where do you want to go?"
          >
          <button type="submit">Explore <span>↗</span></button>
        </form>

        <div class="hero-meta">
          <span><i></i> Discover local places</span>
          <span>Made for curious explorers</span>
        </div>
      </div>

      <div class="hero-art" aria-hidden="true">
        <div class="sun-disc"></div>
        <div class="hill hill-back"></div>
        <div class="hill hill-front"></div>
        <div class="river-line"></div>

        <div class="art-caption">
          <span>08°57' N · 125°32' E</span>
          <strong>Agusan del Norte, Philippines</strong>
        </div>
      </div>

      <div class="hero-side-note">
        TAKE THE SCENIC ROUTE · BUTUAN CITY
      </div>
    </section>

    <section class="category-section content-wrap">
      <div class="category-intro">
        <p class="eyebrow">START EXPLORING</p>
        <h2>What are you<br>in the mood for?</h2>
      </div>

      <NuxtLink
        v-for="(category, index) in categories"
        :key="category.name"
        :to="{ path: '/explore', query: { category: category.name } }"
        class="category-tile"
      >
        <span class="category-index">0{{ index + 1 }}</span>
        <span class="category-icon">{{ category.icon }}</span>
        <strong>{{ category.name }}</strong>
        <small>{{ category.note }}</small>
        <span class="tile-arrow">↗</span>
      </NuxtLink>
    </section>

    <section class="featured-section content-wrap">
      <SectionHeading
        eyebrow="A GOOD PLACE TO BEGIN"
        title="Worth the detour."
        description="A few local favorites to put on your map."
        link-text="See all places"
        link-to="/explore"
      />

      <div v-if="pending" class="loading-note">
        Finding places around Butuan...
      </div>

      <div v-else-if="featured.length" class="destination-grid">
        <DestinationCard
          v-for="place in featured"
          :key="place.id"
          :destination="place"
        />
      </div>

      <div v-else class="empty-featured">
        <p>
          {{ error ? 'Unable to load destinations right now.' : 'New places are finding their way here.' }}
        </p>
        <NuxtLink to="/explore" class="text-link">
          Explore all destinations ↗
        </NuxtLink>
      </div>
    </section>

    <section class="heritage-band">
      <div class="heritage-art">
        <span class="heritage-sun"></span>
        <div class="boat-shape">⌁</div>
        <span class="heritage-coordinate">BUTUAN'S MARITIME STORY</span>
      </div>

      <div class="heritage-copy">
        <p class="eyebrow">ROOTED IN HISTORY</p>
        <h2>Before the roads,<br>there were the <em>waters.</em></h2>
        <p>
          Travel deeper into the story of the Balangay —
          the boats that connect Butuan to a remarkable maritime past.
        </p>
        <NuxtLink to="/explore?category=Heritage" class="heritage-link">
          Discover the heritage <span>↗</span>
        </NuxtLink>
      </div>
    </section>

    <section class="community-strip content-wrap">
      <div>
        <p class="eyebrow">THE CITY, THROUGH LOCAL EYES</p>
        <h2>Every place has a story.<br><em>What's yours?</em></h2>
      </div>

      <NuxtLink to="/community" class="button">
        Meet the community <span>↗</span>
      </NuxtLink>
    </section>
  </div>
</template>