import client from './client'
import type { Result } from '@/types/api'
import type { DashboardSummary, VolumeStats, StrengthStats, BodyMeasurement } from '@/types/models'

export const statsApi = {
  getSummary() {
    return client.get<Result<DashboardSummary>>('/stats/summary')
  },

  getVolume(params: { exerciseId?: number; startDate?: string; endDate?: string; period?: string }) {
    return client.get<Result<VolumeStats[]>>('/stats/volume', { params })
  },

  getStrength(exerciseId: number, params?: { startDate?: string; endDate?: string }) {
    return client.get<Result<StrengthStats[]>>('/stats/strength', { params: { ...params, exerciseId } })
  },

  getMeasurements(params?: { startDate?: string; endDate?: string }) {
    return client.get<Result<BodyMeasurement[]>>('/stats/measurements', { params })
  }
}
