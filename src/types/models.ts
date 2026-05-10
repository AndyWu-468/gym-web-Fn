export interface User {
  id: number
  username: string
  email: string | null
  displayName: string | null
  avatarUrl: string | null
  createdAt: string
}

export interface ExerciseCategory {
  id: number
  name: string
  description: string | null
  icon: string | null
  sortOrder: number
}

export interface Exercise {
  id: number
  name: string
  categoryId: number
  categoryName?: string
  description: string | null
  muscleGroup: string | null
  equipmentNeeded: string | null
  instructions: string | null
  imageKey: string | null
  imageUrl: string | null
  isActive: boolean
  createdAt: string
}

export interface WorkoutSession {
  id: number
  userId: number
  name: string | null
  notes: string | null
  startedAt: string
  endedAt: string | null
  createdAt: string
  exercises?: WorkoutExercise[]
}

export interface WorkoutExercise {
  id: number
  workoutSessionId: number
  exerciseId: number
  exerciseName?: string
  sortOrder: number
  notes: string | null
  sets: WorkoutSet[]
}

export interface WorkoutSet {
  id: number
  workoutExerciseId: number
  setNumber: number
  weightKg: number
  reps: number
  rpe: number | null
  isWarmup: boolean
}

export interface BodyMeasurement {
  id: number
  userId: number
  measuredAt: string
  weightKg: number | null
  bodyFatPercentage: number | null
  chestCm: number | null
  waistCm: number | null
  hipCm: number | null
  leftArmCm: number | null
  rightArmCm: number | null
  leftThighCm: number | null
  rightThighCm: number | null
  leftCalfCm: number | null
  rightCalfCm: number | null
  notes: string | null
}

export interface DashboardSummary {
  sessionsThisMonth: number
  volumeThisWeek: number
  currentStreak: number
  totalPRs: number
  lastSession: WorkoutSession | null
}

export interface VolumeStats {
  period: string
  volume: number
  date: string
}

export interface StrengthStats {
  date: string
  estimatedOneRM: number
  weight: number
  reps: number
}

export interface MediaAttachment {
  id: number
  exerciseId: number | null
  userId: number
  fileName: string
  fileKey: string
  fileSize: number
  contentType: string
  url: string
  createdAt: string
}
