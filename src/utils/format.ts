export function formatDate(dateStr: string, withTime = false): string {
  const date = new Date(dateStr)
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {})
  }
  return date.toLocaleDateString('zh-CN', options)
}

export function formatWeight(kg: number): string {
  return `${kg} kg`
}

export function formatVolume(weight: number, reps: number): number {
  return weight * reps
}

export function formatDuration(start: string, end: string): string {
  const ms = new Date(end).getTime() - new Date(start).getTime()
  const minutes = Math.floor(ms / 60000)
  if (minutes < 60) return `${minutes} 分钟`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return `${hours} 小时 ${remaining} 分钟`
}

export function estimate1RM(weight: number, reps: number): number {
  if (reps === 1) return weight
  if (reps > 10) reps = 10
  return Math.round(weight * (1 + reps / 30) * 10) / 10
}
