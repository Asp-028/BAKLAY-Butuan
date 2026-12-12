import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
  User
} from '~/types/auth'
import { useAuthService } from '~/services/auth.service'

function toAuthUser(user: User): AuthUser {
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
  const isAuthenticated = computed(
    () => currentUser.value !== null
  )

  async function login(payload: LoginPayload) {
    loading.value = true
    error.value = null

    try {
      const user = await service.login(payload)
      currentUser.value = toAuthUser(user)
      return currentUser.value
    } catch (loginError) {
      error.value =
        loginError instanceof Error
          ? loginError.message
          : 'Failed to log in.'
      return null
    } finally {
      loading.value = false
    }
  }

  async function register(payload: RegisterPayload) {
    loading.value = true
    error.value = null

    try {
      const user = await service.register(payload)
      currentUser.value = toAuthUser(user)
      return currentUser.value
    } catch (registrationError) {
      error.value =
        registrationError instanceof Error
          ? registrationError.message
          : 'Failed to register.'
      return null
    } finally {
      loading.value = false
    }
  }

  function logout() {
    currentUser.value = null
    error.value = null
  }

  return {
    currentUser,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout
  }
})
