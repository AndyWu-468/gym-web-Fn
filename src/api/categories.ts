import client from './client'
import type { Result } from '@/types/api'
import type { ExerciseCategory } from '@/types/models'

export const categoriesApi = {
  getCategories() {
    return client.get<Result<ExerciseCategory[]>>('/categories')
  },

  getCategory(id: number) {
    return client.get<Result<ExerciseCategory>>(`/categories/${id}`)
  },

  createCategory(data: { name: string; description?: string; icon?: string; sortOrder?: number }) {
    return client.post<Result<ExerciseCategory>>('/categories', data)
  },

  updateCategory(id: number, data: { name?: string; description?: string; icon?: string; sortOrder?: number }) {
    return client.put<Result<ExerciseCategory>>(`/categories/${id}`, data)
  },

  deleteCategory(id: number) {
    return client.delete<Result<null>>(`/categories/${id}`)
  }
}
