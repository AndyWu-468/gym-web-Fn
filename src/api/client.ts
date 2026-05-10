import axios from 'axios'
import type { Result } from '@/types/api'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL + '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const refreshToken = localStorage.getItem('refreshToken')

      if (refreshToken) {
        try {
          const res = await axios.post<Result<{ token: string; refreshToken: string }>>(
            originalRequest.baseURL + '/auth/refresh',
            { refreshToken }
          )

          if (res.data.code === 200) {
            const { token, refreshToken: newRefresh } = res.data.data
            localStorage.setItem('accessToken', token)
            localStorage.setItem('refreshToken', newRefresh)
            originalRequest.headers.Authorization = `Bearer ${token}`
            return client(originalRequest)
          }
        } catch {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          window.location.href = '/login'
        }
      } else {
        localStorage.removeItem('accessToken')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default client
