export interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface UpdateProfilePayload {
  name: string
  email: string
}
