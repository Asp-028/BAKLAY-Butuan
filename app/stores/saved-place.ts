import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SavedPlace } from '~/types/saved-place'
import { useSavedPlaceService } from '~/services/saved-place.service'
import { useDestinationService } from '~/services/destination.service'
import { useAuthStore } from '~/stores/auth'

export const useSavedPlaceStore = defineStore('saved-place', () => {
  const service = useSavedPlaceService()
  const destinationService = useDestinationService()
  const authStore = useAuthStore()

  const savedPlaces = ref<SavedPlace[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchSavedPlaces() {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      savedPlaces.value = await service.getSavedPlaces()
    } catch {
      error.value = 'Failed to load saved places.'
    } finally {
      loading.value = false
    }
  }

  async function fetchSavedPlacesByUserId(userId: string) {
    if (loading.value) return

    loading.value = true
    error.value = null
    savedPlaces.value = []

    try {
      savedPlaces.value =
        await service.getSavedPlacesByUserId(userId)
    } catch {
      error.value = 'Failed to load saved places.'
    } finally {
      loading.value = false
    }
  }

  async function fetchCurrentUserSavedPlaces() {
    const userId = authStore.currentUser?.id

    if (!userId) {
      error.value = 'Please log in to view saved places.'
      savedPlaces.value = []
      return
    }

    await fetchSavedPlacesByUserId(userId)
  }

  function isSaved(destinationId: string) {
    return savedPlaces.value.some(
      place =>
        place.destinationId === destinationId &&
        place.userId === authStore.currentUser?.id
    )
  }

  async function savePlace(destinationId: string) {
    if (loading.value) return null

    loading.value = true
    error.value = null

    try {
      const userId = authStore.currentUser?.id

      if (!destinationId.trim()) {
        error.value = 'A destination ID is required.'
        return null
      }

      if (!userId) {
        error.value = 'Please log in to save places.'
        return null
      }

      const userPlaces =
        await service.getSavedPlacesByUserId(userId)

      savedPlaces.value = userPlaces

      const existingPlace = userPlaces.find(
        place => place.destinationId === destinationId
      )

      if (existingPlace) {
        return existingPlace
      }

      await destinationService.getDestinationById(destinationId)

      const savedPlace = await service.savePlace({
        destinationId,
        userId
      })

      savedPlaces.value.push(savedPlace)

      return savedPlace
    } catch {
      error.value = 'Failed to save place.'
      return null
    } finally {
      loading.value = false
    }
  }

  async function unsavePlace(destinationId: string) {
    if (loading.value) return false

    loading.value = true
    error.value = null

    try {
      const userId = authStore.currentUser?.id

      if (!userId) {
        error.value = 'Please log in to remove saved places.'
        return false
      }

      const userPlaces =
        await service.getSavedPlacesByUserId(userId)

      savedPlaces.value = userPlaces

      const savedPlace = userPlaces.find(
        place => place.destinationId === destinationId
      )

      if (!savedPlace) {
        return false
      }

      await service.unsavePlace(savedPlace.id)

      savedPlaces.value = savedPlaces.value.filter(
        place => place.id !== savedPlace.id
      )

      return true
    } catch {
      error.value = 'Failed to remove saved place.'
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    savedPlaces,
    loading,
    error,
    fetchSavedPlaces,
    fetchSavedPlacesByUserId,
    fetchCurrentUserSavedPlaces,
    isSaved,
    savePlace,
    unsavePlace
  }
})