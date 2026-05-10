import client from './client'
import type { Result, LoginRequest, RegisterRequest, LoginResponse } from '@/types/api'
import type { User } from '@/types/models'

export const authApi = {
  login(data: LoginRequest) {
    return client.post<Result<LoginResponse>>('/auth/login', data)
  },

  register(data: RegisterRequest) {
    return client.post<Result<null>>('/auth/register', data)
  },

  refresh(refreshToken: string) {
    return client.post<Result<{ token: string; refreshToken: string }>>('/auth/refresh', { refreshToken })
  },

  getMe() {
    return client.get<Result<User>>('/auth/me')
  },

  updateMe(data: { displayName?: string; email?: string }) {
    return client.put<Result<User>>('/auth/me', data)
  }
}
