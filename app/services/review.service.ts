import type {
  CreateReviewPayload,
  Review
} from '~/types/review'

export function useReviewService() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  function getReviews() {
    return $fetch<Review[]>('/reviews', {
      baseURL
    })
  }

  function getReviewById(id: string) {
    return $fetch<Review>(`/reviews/${id}`, {
      baseURL
    })
  }

  async function getReviewsByDestinationId(
    destinationId: string
  ) {
    const reviews = await getReviews()

    return reviews.filter(
      review => review.destinationId === destinationId
    )
  }

  function createReview(payload: CreateReviewPayload) {
    return $fetch<Review>('/reviews', {
      baseURL,
      method: 'POST',
      body: {
        ...payload,
        createdAt: new Date().toISOString()
      }
    })
  }

  return {
    getReviews,
    getReviewById,
    getReviewsByDestinationId,
    createReview
  }
}