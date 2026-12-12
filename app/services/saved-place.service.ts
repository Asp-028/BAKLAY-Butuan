import type {
  CreateSavedPlacePayload,
  SavedPlace
} from '~/types/saved-place'

export function useSavedPlaceService() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  function getSavedPlaces() {
    return $fetch<SavedPlace[]>('/savedPlaces', {
      baseURL
    })
  }

  async function getSavedPlacesByUserId(userId: string) {
    const savedPlaces = await getSavedPlaces()

    return savedPlaces.filter(place => place.userId === userId)
  }

  function savePlace(payload: CreateSavedPlacePayload) {
    return $fetch<SavedPlace>('/savedPlaces', {
      baseURL,
      method: 'POST',
      body: {
        ...payload,
        createdAt: new Date().toISOString()
      }
    })
  }

  function unsavePlace(id: string) {
    return $fetch<void>(`/savedPlaces/${id}`, {
      baseURL,
      method: 'DELETE'
    })
  }

  return {
    getSavedPlaces,
    getSavedPlacesByUserId,
    savePlace,
    unsavePlace
  }
}