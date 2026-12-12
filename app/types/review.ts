export interface Review {
  id: string
  destinationId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export interface CreateReviewPayload {
  destinationId: string
  userId: string
  userName: string
  rating: number
  comment: string
}

export interface SubmitReviewPayload {
  destinationId: string
  rating: number
  comment: string
}