export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const DEFAULT_PAGE_SIZE = 20

export const MEASUREMENT_FIELDS = [
  { key: 'weightKg', label: '体重 (kg)' },
  { key: 'bodyFatPercentage', label: '体脂率 (%)' },
  { key: 'chestCm', label: '胸围 (cm)' },
  { key: 'waistCm', label: '腰围 (cm)' },
  { key: 'hipCm', label: '臀围 (cm)' },
  { key: 'leftArmCm', label: '左臂围 (cm)' },
  { key: 'rightArmCm', label: '右臂围 (cm)' },
  { key: 'leftThighCm', label: '左大腿围 (cm)' },
  { key: 'rightThighCm', label: '右大腿围 (cm)' },
  { key: 'leftCalfCm', label: '左小腿围 (cm)' },
  { key: 'rightCalfCm', label: '右小腿围 (cm)' }
] as const

export const CATEGORY_ICONS: Record<string, string> = {
  '胸': 'like-o',
  '背': 'shield-o',
  '腿': 'fire-o',
  '肩': 'star-o',
  '手臂': 'gem-o',
  '核心': 'circle-o'
}
