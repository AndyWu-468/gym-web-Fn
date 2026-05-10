import client from './client'
import type { Result, PageResult } from '@/types/api'
import type { WorkoutSession, WorkoutExercise, WorkoutSet } from '@/types/models'

export interface SessionQueryParams {
  page?: number
  size?: number
  startDate?: string
  endDate?: string
}

export const sessionsApi = {
  getSessions(params?: SessionQueryParams) {
    return client.get<Result<PageResult<WorkoutSession>>>('/sessions', { params })
  },

  getSession(id: number) {
    return client.get<Result<WorkoutSession>>(`/sessions/${id}`)
  },

  createSession(data: { name?: string; notes?: string; startedAt?: string }) {
    return client.post<Result<WorkoutSession>>('/sessions', data)
  },

  updateSession(id: number, data: { name?: string; notes?: string }) {
    return client.put<Result<WorkoutSession>>(`/sessions/${id}`, data)
  },

  endSession(id: number, durationMinutes?: number) {
    return client.put<Result<null>>(`/sessions/${id}/end`, { durationMinutes })
  },

  deleteSession(id: number) {
    return client.delete<Result<null>>(`/sessions/${id}`)
  },

  addExercise(sessionId: number, exerciseId: number) {
    return client.post<Result<WorkoutExercise>>(`/sessions/${sessionId}/exercises`, { exerciseId })
  },

  removeExercise(sessionId: number, exerciseId: number) {
    return client.delete<Result<null>>(`/sessions/${sessionId}/exercises/${exerciseId}`)
  },

  addSet(sessionId: number, exerciseId: number, data: { weightKg: number; reps: number; rpe?: number; isWarmup?: boolean }) {
    return client.post<Result<WorkoutSet>>(`/sessions/${sessionId}/exercises/${exerciseId}/sets`, data)
  },

  updateSet(sessionId: number, exerciseId: number, setId: number, data: Partial<WorkoutSet>) {
    return client.put<Result<WorkoutSet>>(`/sessions/${sessionId}/exercises/${exerciseId}/sets/${setId}`, data)
  },

  deleteSet(sessionId: number, exerciseId: number, setId: number) {
    return client.delete<Result<null>>(`/sessions/${sessionId}/exercises/${exerciseId}/sets/${setId}`)
  }
}
