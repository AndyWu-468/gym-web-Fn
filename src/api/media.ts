import client from './client'
import type { Result } from '@/types/api'
import type { MediaAttachment } from '@/types/models'

export const mediaApi = {
  upload(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return client.post<Result<MediaAttachment>>('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  deleteMedia(id: number) {
    return client.delete<Result<null>>(`/media/${id}`)
  }
}
