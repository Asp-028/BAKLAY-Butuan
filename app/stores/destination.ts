import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Destination } from '~/types/destination'
import { useDestinationService } from '~/services/destination.service'

export const useDestinationStore = defineStore('destination', () => {
  const service = useDestinationService()

  const destinations = ref<Destination[]>([])
  const selectedDestination = ref<Destination | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchDestinations() {
    loading.value = true
    error.value = null

    try {
      destinations.value = await service.getDestinations()
    } catch {
      error.value = 'Failed to load destinations.'
    } finally {
      loading.value = false
    }
  }

  async function fetchDestinationById(id: string) {
    loading.value = true
    error.value = null
    selectedDestination.value = null

    try {
      selectedDestination.value =
        await service.getDestinationById(id)
    } catch {
      error.value = 'Failed to load destination details.'
    } finally {
      loading.value = false
    }
  }

  return {
    destinations,
    selectedDestination,
    loading,
    error,
    fetchDestinations,
    fetchDestinationById
  }
})