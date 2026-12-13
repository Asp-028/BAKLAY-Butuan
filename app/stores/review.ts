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
  let collectionRequestVersion = 0
  let selectedRequestVersion = 0
  let submissionRequestVersion = 0
  let submissionInProgress = false
  let pendingRetrievalCount = 0

  function beginRetrieval() {
    pendingRetrievalCount++
    loading.value = true
    error.value = null
  }

  function finishRetrieval() {
    pendingRetrievalCount = Math.max(
      0,
      pendingRetrievalCount - 1
    )
    loading.value =
      pendingRetrievalCount > 0 || submissionInProgress
  }

  function getErrorStatus(error: unknown) {
    if (!error || typeof error !== 'object') {
      return null
    }

    const candidate = error as {
      statusCode?: unknown
      status?: unknown
      response?: {
        status?: unknown
      }
    }

    if (typeof candidate.statusCode === 'number') {
      return candidate.statusCode
    }

    if (typeof candidate.status === 'number') {
      return candidate.status
    }

    if (
      candidate.response &&
      typeof candidate.response.status === 'number'
    ) {
      return candidate.response.status
    }

    return null
  }

  function getSubmissionErrorMessage(error: unknown) {
    if (getErrorStatus(error) === 404) {
      return 'Destination not found.'
    }

    if (
      error instanceof Error &&
      error.message === 'A valid destination ID is required.'
    ) {
      return error.message
    }

    return 'Failed to submit review.'
  }

  watch(
    [
      () => authStore.currentUser?.id,
      () => authStore.currentUser?.name
    ],
    () => {
      submissionRequestVersion++

      if (submissionInProgress) {
        submissionInProgress = false
        loading.value = pendingRetrievalCount > 0
      }
    },
    { flush: 'sync' }
  )

  async function fetchReviews() {
    if (submissionInProgress) return

    const requestVersion = ++collectionRequestVersion
    activeDestinationId = null
    beginRetrieval()

    try {
      const fetchedReviews = await service.getReviews()

      if (requestVersion === collectionRequestVersion) {
        reviews.value = fetchedReviews
      }
    } catch {
      if (requestVersion === collectionRequestVersion) {
        reviews.value = []
        error.value = 'Failed to load reviews.'
      }
    } finally {
      finishRetrieval()
    }
  }

  async function fetchReviewById(id: string) {
    if (submissionInProgress) return

    const requestVersion = ++selectedRequestVersion
    beginRetrieval()
    selectedReview.value = null

    try {
      const fetchedReview = await service.getReviewById(id)

      if (requestVersion === selectedRequestVersion) {
        selectedReview.value = fetchedReview
      }
    } catch {
      if (requestVersion === selectedRequestVersion) {
        error.value = 'Failed to load review details.'
      }
    } finally {
      finishRetrieval()
    }
  }

  async function fetchReviewsByDestinationId(
    destinationId: string
  ) {
    if (submissionInProgress) return

    const requestVersion = ++collectionRequestVersion
    let normalizedDestinationId = ''

    try {
      normalizedDestinationId =
        typeof destinationId === 'string'
          ? destinationId.trim()
          : ''

      if (
        !normalizedDestinationId ||
        normalizedDestinationId === '.' ||
        normalizedDestinationId === '..'
      ) {
        error.value = 'A valid destination ID is required.'
        return
      }
    } catch {
      error.value = 'A valid destination ID is required.'
      return
    }

    activeDestinationId = normalizedDestinationId
    beginRetrieval()
    reviews.value = []

    try {
      const fetchedReviews =
        await service.getReviewsByDestinationId(
          normalizedDestinationId
        )

      if (requestVersion === collectionRequestVersion) {
        reviews.value = fetchedReviews
      }
    } catch {
      if (requestVersion === collectionRequestVersion) {
        error.value =
          'Failed to load destination reviews.'
      }
    } finally {
      finishRetrieval()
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
        getSubmissionErrorMessage(submissionError)
      return null
    } finally {
      if (requestVersion === submissionRequestVersion) {
        submissionInProgress = false
        loading.value = pendingRetrievalCount > 0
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