import client from './client'
import type { Result, PageResult } from '@/types/api'
import type { BodyMeasurement } from '@/types/models'

export interface MeasurementQueryParams {
  page?: number
  size?: number
  startDate?: string
  endDate?: string
}

export const measurementsApi = {
  getMeasurements(params?: MeasurementQueryParams) {
    return client.get<Result<PageResult<BodyMeasurement>>>('/measurements', { params })
  },

  getLatest() {
    return client.get<Result<BodyMeasurement>>('/measurements/latest')
  },

  createMeasurement(data: Partial<BodyMeasurement>) {
    return client.post<Result<BodyMeasurement>>('/measurements', data)
  },

  updateMeasurement(id: number, data: Partial<BodyMeasurement>) {
    return client.put<Result<BodyMeasurement>>(`/measurements/${id}`, data)
  },

  deleteMeasurement(id: number) {
    return client.delete<Result<null>>(`/measurements/${id}`)
  }
}
