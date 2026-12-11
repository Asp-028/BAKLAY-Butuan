import type { Destination } from '~/types/destination'

export function useDestinationService() {
  const config = useRuntimeConfig()

  function getDestinations() {
    return $fetch<Destination[]>('/destinations', {
      baseURL: config.public.apiBase
    })
  }

  return {
    getDestinations
  }
}