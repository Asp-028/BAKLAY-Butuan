import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Review } from '~/types/review'
import { useReviewService } from '~/services/review.service'

export const useReviewStore = defineStore('review', () => {
  const service = useReviewService()

  const reviews = ref<Review[]>([])
  const selectedReview = ref<Review | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchReviews() {
    loading.value = true
    error.value = null

    try {
      reviews.value = await service.getReviews()
    } catch {
      reviews.value = []
      error.value = 'Failed to load reviews.'
    } finally {
      loading.value = false
    }
  }

  async function fetchReviewById(id: string) {
    loading.value = true
    error.value = null
    selectedReview.value = null

    try {
      selectedReview.value = await service.getReviewById(id)
    } catch {
      error.value = 'Failed to load review details.'
    } finally {
      loading.value = false
    }
  }

  async function fetchReviewsByDestinationId(
    destinationId: string
  ) {
    loading.value = true
    error.value = null
    reviews.value = []

    try {
      reviews.value =
        await service.getReviewsByDestinationId(destinationId)
    } catch {
      error.value = 'Failed to load destination reviews.'
    } finally {
      loading.value = false
    }
  }

  return {
    reviews,
    selectedReview,
    loading,
    error,
    fetchReviews,
    fetchReviewById,
    fetchReviewsByDestinationId
  }
})