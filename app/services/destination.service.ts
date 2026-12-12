import type { Destination } from '~/types/destination'

export function useDestinationService() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  function getDestinations() {
    return $fetch<Destination[]>('/destinations', {
      baseURL
    })
  }

  function getDestinationById(id: string) {
    return $fetch<Destination>(`/destinations/${id}`, {
      baseURL
    })
  }

  return {
    getDestinations,
    getDestinationById
  }
}