import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/models'
import { authApi } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('accessToken'))
  const refreshToken = ref<string | null>(localStorage.getItem('refreshToken'))

  const isAuthenticated = computed(() => !!token.value)

  function setTokens(accessToken: string, newRefreshToken: string) {
    token.value = accessToken
    refreshToken.value = newRefreshToken
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', newRefreshToken)
  }

  async function login(username: string, password: string) {
    const res = await authApi.login({ username, password })
    if (res.data.code === 200) {
      const { token: t, refreshToken: rt, user: u } = res.data.data
      setTokens(t, rt)
      user.value = u
    }
    return res.data
  }

  async function register(username: string, password: string, displayName?: string) {
    const res = await authApi.register({ username, password, displayName })
    return res.data
  }

  async function fetchUser() {
    const res = await authApi.getMe()
    if (res.data.code === 200) {
      user.value = res.data.data
    }
  }

  function logout() {
    user.value = null
    token.value = null
    refreshToken.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  return { user, token, refreshToken, isAuthenticated, login, register, fetchUser, logout, setTokens }
})
