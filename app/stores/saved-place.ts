import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SavedPlace } from '~/types/saved-place'
import { useSavedPlaceService } from '~/services/saved-place.service'
import { useDestinationService } from '~/services/destination.service'

export const useSavedPlaceStore = defineStore('saved-place', () => {
  const service = useSavedPlaceService()
  const destinationService = useDestinationService()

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

  function isSaved(destinationId: string, userId: string) {
    return savedPlaces.value.some(
      place =>
        place.destinationId === destinationId &&
        place.userId === userId
    )
  }

  async function savePlace(
    destinationId: string,
    userId: string
  ) {
    if (loading.value) return null

    loading.value = true
    error.value = null

    try {
      if (!destinationId.trim() || !userId.trim()) {
        error.value = 'Destination and user IDs are required.'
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

  async function unsavePlace(
    destinationId: string,
    userId: string
  ) {
    if (loading.value) return false

    loading.value = true
    error.value = null

    try {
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
    isSaved,
    savePlace,
    unsavePlace
  }
})