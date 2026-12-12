import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User
} from '~/types/auth'
import { useAuthService } from '~/services/auth.service'

function toAuthUser(user: User | AuthUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  }
}

export const useAuthStore = defineStore('auth', () => {
  const service = useAuthService()
  const currentUser = useCookie<AuthUser | null>('auth-user', {
    default: () => null,
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax'
  })
  const loading = ref(false)
  const error = ref<string | null>(null)
  let authRequestId = 0
  const isAuthenticated = computed(
    () => currentUser.value !== null
  )

  async function login(payload: LoginPayload) {
    if (loading.value) return null

    const requestId = ++authRequestId
    loading.value = true
    error.value = null

    try {
      const user = await service.login(payload)

      if (requestId !== authRequestId) return null

      currentUser.value = toAuthUser(user)
      return currentUser.value
    } catch (loginError) {
      if (requestId !== authRequestId) return null

      error.value =
        loginError instanceof Error
          ? loginError.message
          : 'Failed to log in.'
      return null
    } finally {
      if (requestId === authRequestId) {
        loading.value = false
      }
    }
  }

  async function register(payload: RegisterPayload) {
    if (loading.value) return null

    const requestId = ++authRequestId
    loading.value = true
    error.value = null

    try {
      const user = await service.register(payload)

      if (requestId !== authRequestId) return null

      currentUser.value = toAuthUser(user)
      return currentUser.value
    } catch (registrationError) {
      if (requestId !== authRequestId) return null

      error.value =
        registrationError instanceof Error
          ? registrationError.message
          : 'Failed to register.'
      return null
    } finally {
      if (requestId === authRequestId) {
        loading.value = false
      }
    }
  }

  async function fetchProfile() {
    if (loading.value) return null

    const userId = currentUser.value?.id
    if (!userId) {
      error.value = 'You must be logged in to access your profile.'
      return null
    }

    const requestId = ++authRequestId
    loading.value = true
    error.value = null

    try {
      const user = await service.getProfile(userId)

      if (
        requestId !== authRequestId ||
        currentUser.value?.id !== userId
      ) {
        return null
      }

      currentUser.value = toAuthUser(user)
      return currentUser.value
    } catch (profileError) {
      if (requestId !== authRequestId) return null

      error.value =
        profileError instanceof Error
          ? profileError.message
          : 'Failed to retrieve profile.'
      return null
    } finally {
      if (requestId === authRequestId) {
        loading.value = false
      }
    }
  }

  async function updateProfile(payload: UpdateProfilePayload) {
    if (loading.value) return null

    const userId = currentUser.value?.id
    if (!userId) {
      error.value = 'You must be logged in to access your profile.'
      return null
    }

    const requestId = ++authRequestId
    loading.value = true
    error.value = null

    try {
      const user = await service.updateProfile(userId, payload)

      if (
        requestId !== authRequestId ||
        currentUser.value?.id !== userId
      ) {
        return null
      }

      currentUser.value = toAuthUser(user)
      return currentUser.value
    } catch (profileError) {
      if (requestId !== authRequestId) return null

      error.value =
        profileError instanceof Error
          ? profileError.message
          : 'Failed to update profile.'
      return null
    } finally {
      if (requestId === authRequestId) {
        loading.value = false
      }
    }
  }

  function logout() {
    authRequestId++
    currentUser.value = null
    error.value = null
    loading.value = false
  }

  return {
    currentUser,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    fetchProfile,
    updateProfile,
    logout
  }
})
