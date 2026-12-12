import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type {
  Review,
  SubmitReviewPayload
} from '~/types/review'
import { useReviewService } from '~/services/review.service'
import { useDestinationService } from '~/services/destination.service'
import { useAuthStore } from '~/stores/auth'

export const useReviewStore = defineStore('review', () => {
  const service = useReviewService()
  const destinationService = useDestinationService()
  const authStore = useAuthStore()

  const reviews = ref<Review[]>([])
  const selectedReview = ref<Review | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  let activeDestinationId: string | null = null
  let submissionRequestVersion = 0
  let submissionInProgress = false

  watch(
    () => [
      authStore.currentUser?.id,
      authStore.currentUser?.name
    ],
    () => {
      submissionRequestVersion++

      if (submissionInProgress) {
        submissionInProgress = false
        loading.value = false
      }
    },
    { flush: 'sync' }
  )

  async function fetchReviews() {
    if (submissionInProgress) return

    activeDestinationId = null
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
    if (submissionInProgress) return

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
    if (submissionInProgress) return

    activeDestinationId = destinationId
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

  async function createReview(
    payload: SubmitReviewPayload
  ): Promise<Review | null> {
    if (submissionInProgress || loading.value) return null

    const submittingUserId = authStore.currentUser?.id
    const submittingUserName = authStore.currentUser?.name

    if (!submittingUserId || !submittingUserName) {
      error.value = 'Please log in to submit a review.'
      return null
    }

    const destinationId =
      typeof payload.destinationId === 'string'
        ? payload.destinationId.trim()
        : ''
    const rating = payload.rating
    const comment =
      typeof payload.comment === 'string'
        ? payload.comment.trim()
        : ''

    if (!destinationId) {
      error.value = 'A destination ID is required.'
      return null
    }

    if (
      typeof rating !== 'number' ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      error.value =
        'Rating must be an integer from 1 to 5.'
      return null
    }

    if (!comment) {
      error.value = 'A review comment is required.'
      return null
    }

    const requestVersion = ++submissionRequestVersion
    submissionInProgress = true
    loading.value = true
    error.value = null

    try {
      await destinationService.getDestinationById(destinationId)

      if (
        requestVersion !== submissionRequestVersion ||
        authStore.currentUser?.id !== submittingUserId ||
        authStore.currentUser?.name !== submittingUserName
      ) {
        return null
      }

      const review = await service.createReview({
        destinationId,
        userId: submittingUserId,
        userName: submittingUserName,
        rating,
        comment
      })

      if (
        requestVersion !== submissionRequestVersion ||
        authStore.currentUser?.id !== submittingUserId ||
        authStore.currentUser?.name !== submittingUserName
      ) {
        return null
      }

      if (
        activeDestinationId === null ||
        activeDestinationId === review.destinationId
      ) {
        const existingReview = reviews.value.find(
          currentReview => currentReview.id === review.id
        )

        if (!existingReview) {
          reviews.value.push(review)
        }
      }

      return review
    } catch (submissionError) {
      if (requestVersion !== submissionRequestVersion) {
        return null
      }

      error.value =
        submissionError instanceof Error
          ? submissionError.message
          : 'Failed to submit review.'
      return null
    } finally {
      if (requestVersion === submissionRequestVersion) {
        submissionInProgress = false
        loading.value = false
      }
    }
  }

  return {
    reviews,
    selectedReview,
    loading,
    error,
    fetchReviews,
    fetchReviewById,
    fetchReviewsByDestinationId,
    createReview
  }
})