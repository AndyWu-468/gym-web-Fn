import client from './client'
import type { Result, PageResult } from '@/types/api'
import type { Exercise } from '@/types/models'

export interface ExerciseQueryParams {
  page?: number
  size?: number
  categoryId?: number
  search?: string
}

export const exercisesApi = {
  getExercises(params?: ExerciseQueryParams) {
    return client.get<Result<PageResult<Exercise>>>('/exercises', { params })
  },

  getExercise(id: number) {
    return client.get<Result<Exercise>>(`/exercises/${id}`)
  },

  createExercise(data: Partial<Exercise>) {
    return client.post<Result<Exercise>>('/exercises', data)
  },

  updateExercise(id: number, data: Partial<Exercise>) {
    return client.put<Result<Exercise>>(`/exercises/${id}`, data)
  },

  deleteExercise(id: number) {
    return client.delete<Result<null>>(`/exercises/${id}`)
  },

  uploadImage(exerciseId: number, file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return client.post<Result<{ imageUrl: string }>>(`/exercises/${exerciseId}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}
