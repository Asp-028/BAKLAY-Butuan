import type {
  LoginPayload,
  RegisterPayload,
  User
} from '~/types/auth'

export function useAuthService() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  function getUsers() {
    return $fetch<User[]>('/users', {
      baseURL
    })
  }

  async function login(payload: LoginPayload) {
    const email = payload.email.trim().toLowerCase()
    const users = await getUsers()
    const user = users.find(
      currentUser =>
        currentUser.email.toLowerCase() === email &&
        currentUser.password === payload.password
    )

    if (!user) {
      throw new Error('Invalid email or password.')
    }

    return user
  }

  async function register(payload: RegisterPayload) {
    const name = payload.name.trim()
    const email = payload.email.trim().toLowerCase()

    if (!name || !email || !payload.password) {
      throw new Error('Name, email, and password are required.')
    }

    const users = await getUsers()
    const existingUser = users.find(
      user => user.email.toLowerCase() === email
    )

    if (existingUser) {
      throw new Error('An account with this email already exists.')
    }

    return $fetch<User>('/users', {
      baseURL,
      method: 'POST',
      body: {
        name,
        email,
        password: payload.password,
        createdAt: new Date().toISOString()
      }
    })
  }

  return {
    getUsers,
    login,
    register
  }
}
