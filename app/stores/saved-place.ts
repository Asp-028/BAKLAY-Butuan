import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SavedPlace } from '~/types/saved-place'
import { useSavedPlaceService } from '~/services/saved-place.service'

export const useSavedPlaceStore = defineStore(
  'saved-place',
  () => {
    const service = useSavedPlaceService()

    const savedPlaces = ref<SavedPlace[]>([])
    const loading = ref(false)
    const error = ref<string | null>(null)

    async function fetchSavedPlaces() {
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
      loading.value = true
      error.value = null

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
      loading.value = true
      error.value = null

      try {
        const existingPlace = savedPlaces.value.find(
          place =>
            place.destinationId === destinationId &&
            place.userId === userId
        )

        if (existingPlace) {
          return existingPlace
        }

        const savedPlacesFromApi =
          await service.getSavedPlaces()
        const existingPlaceFromApi =
          savedPlacesFromApi.find(
            place =>
              place.destinationId === destinationId &&
              place.userId === userId
          )

        if (existingPlaceFromApi) {
          savedPlaces.value = savedPlacesFromApi
          return existingPlaceFromApi
        }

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
      loading.value = true
      error.value = null

      try {
        const savedPlace = savedPlaces.value.find(
          place =>
            place.destinationId === destinationId &&
            place.userId === userId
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
  }
)