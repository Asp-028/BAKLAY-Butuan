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

  function getFeaturedDestinations(): Promise<Destination[]> {
    return $fetch<Destination[]>('/destinations', {
      baseURL,
      query: {
        featured: true
      }
    }).then(destinations =>
      destinations.filter(destination => destination.featured === true)
    )
  }

  return {
    getDestinations,
    getDestinationById,
    getFeaturedDestinations
  }
}