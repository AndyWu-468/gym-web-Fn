<template>
  <div class="workout-active-page">
    <AppHeader title="训练中">
      <template #right>
        <van-icon name="home-o" size="20" @click="$router.push('/dashboard')" />
      </template>
    </AppHeader>

    <div class="workout-content" v-if="session">
      <div class="timer-bar">
        <span class="timer">{{ formattedTime }}</span>
        <span class="session-name">{{ session.name || '未命名训练' }}</span>
      </div>

      <div class="exercise-list">
        <div v-for="we in session.exercises" :key="we.id" class="exercise-card card">
          <div class="exercise-header">
            <h4>{{ we.exerciseName }}</h4>
            <van-icon name="arrow-down" @click="toggleExercise(we.id)" />
          </div>

          <div class="sets-table">
            <div class="set-header-row">
              <span class="col-set">组</span>
              <span class="col-weight">重量(kg)</span>
              <span class="col-reps">次数</span>
              <span class="col-rpe">RPE</span>
              <span class="col-del"></span>
            </div>
            <div v-for="set in we.sets" :key="set.id" class="set-row">
              <span class="col-set">{{ set.setNumber }}</span>
              <div class="col-weight">
                <van-stepper v-model="set.weightKg" :step="0.5" :min="0" :max="999" theme="round" button-size="22" />
              </div>
              <div class="col-reps">
                <van-stepper v-model="set.reps" :step="1" :min="0" :max="99" theme="round" button-size="22" />
              </div>
              <div class="col-rpe">
                <van-stepper v-model="set.rpe" :step="0.5" :min="1" :max="10" theme="round" button-size="22" />
              </div>
              <span class="col-del">
                <van-icon name="cross" size="14" color="#ee0a24" @click="removeSet(we.id, set.id)" />
              </span>
            </div>
          </div>

          <van-button size="small" plain type="primary" block @click="addSet(we.id)">添加一组</van-button>
        </div>
      </div>

      <div class="bottom-actions">
        <van-button type="danger" plain block @click="handleEndSession">结束训练</van-button>
      </div>

      <div class="add-exercise-fab" @click="showExerciseSheet = true">
        <van-icon name="plus" size="24" color="#fff" />
      </div>
    </div>

    <div class="empty-workout" v-else>
      <div class="start-banner">
        <van-icon name="fire-o" size="48" color="#1989fa" />
        <h2>开始训练</h2>
        <p class="start-hint">记录每一次进步</p>
      </div>

      <div class="start-form">
        <van-field
          v-model="workoutName"
          label="训练名称"
          placeholder="例如：周一推胸日"
          clearable
          maxlength="30"
        />
        <van-field
          v-model="workoutDate"
          label="训练日期"
          is-link
          readonly
          @click="(wasPopupOpen = false, showDatePicker = true)"
        />
        <van-button type="primary" block round @click="showNamePopup = true">
          开始新训练
        </van-button>
      </div>

    </div>

    <!-- Date Picker (must be at root level to avoid z-index issues) -->
    <van-calendar v-model:show="showDatePicker" :min-date="new Date(2020, 0, 1)" :max-date="today" @confirm="onDateConfirm" />

    <!-- Name input popup -->
    <van-popup v-model:show="showNamePopup" position="bottom" round :style="{ padding: '24px 20px 32px' }">
      <div class="name-popup">
        <h3>开始训练</h3>
        <van-field
          v-model="workoutName"
          label="名称"
          :placeholder="defaultWorkoutName"
          maxlength="30"
          clearable
        />
        <van-field
          v-model="workoutDate"
          label="日期"
          is-link
          readonly
          @click="(showNamePopup = false, wasPopupOpen = true, showDatePicker = true)"
        />
        <div class="name-popup-actions">
          <van-button plain type="primary" block @click="showNamePopup = false">取消</van-button>
          <van-button type="primary" block @click="startNewSession">确认开始</van-button>
        </div>
      </div>
    </van-popup>

    <!-- Add Exercise Sheet -->
    <van-action-sheet v-model:show="showExerciseSheet" title="选择动作">
      <div class="exercise-search">
        <van-search v-model="searchText" placeholder="搜索动作" />
        <div class="exercise-options">
          <div v-for="ex in filteredExercises" :key="ex.id" class="exercise-option" @click="addExercise(ex.id, ex.name)">
            <span>{{ ex.name }}</span>
            <span class="muscle-tag">{{ ex.muscleGroup }}</span>
          </div>
        </div>
      </div>
    </van-action-sheet>

    <!-- End Session Summary Popup -->
    <van-popup v-model:show="showEndPopup" position="bottom" round :closeable="true" :style="{ padding: '24px 20px 32px' }">
      <div class="end-session-popup">
        <h3 class="end-title">训练总结</h3>

        <div class="end-stats">
          <div class="end-stat-item end-stat-wide">
            <van-icon name="clock-o" size="20" color="#1989fa" />
            <div class="duration-editor">
              <van-stepper v-model="durationHours" :min="0" :max="5" theme="round" button-size="22" />
              <span class="duration-unit">小时</span>
              <van-stepper v-model="durationMinutes" :min="0" :max="55" :step="5" theme="round" button-size="22" />
              <span class="duration-unit">分钟</span>
            </div>
            <span class="end-stat-label">训练时长</span>
          </div>
          <div class="end-stat-item">
            <van-icon name="label-o" size="20" color="#07c160" />
            <span class="end-stat-value">{{ workoutSummary.exerciseCount }}</span>
            <span class="end-stat-label">动作数</span>
          </div>
          <div class="end-stat-item">
            <van-icon name="orders-o" size="20" color="#ff976a" />
            <span class="end-stat-value">{{ workoutSummary.totalSets }}</span>
            <span class="end-stat-label">总组数</span>
          </div>
          <div class="end-stat-item">
            <van-icon name="fire-o" size="20" color="#ee0a24" />
            <span class="end-stat-value">{{ workoutSummary.totalVolume }}<small>kg</small></span>
            <span class="end-stat-label">总容量</span>
          </div>
        </div>

        <div class="end-divider" />

        <div class="end-exercise-summary" v-if="session?.exercises?.length">
          <div v-for="we in session.exercises" :key="we.id" class="end-exercise-row">
            <span class="end-ex-name">{{ we.exerciseName }}</span>
            <span class="end-ex-detail">{{ we.sets.filter(s => s.weightKg > 0).length }} 组</span>
          </div>
        </div>

        <div class="end-actions">
          <van-button plain type="primary" block @click="showEndPopup = false">继续训练</van-button>
          <van-button type="primary" block @click="confirmEndSession" :loading="ending">确认结束</van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { sessionsApi } from '@/api/sessions'
import AppHeader from '@/components/common/AppHeader.vue'
import type { WorkoutSession, WorkoutSet, Exercise } from '@/types/models'

const router = useRouter()

const session = ref<WorkoutSession | null>(null)
const elapsedSeconds = ref(0)
const showExerciseSheet = ref(false)
const showEndPopup = ref(false)
const showNamePopup = ref(false)
const showDatePicker = ref(false)
const ending = ref(false)
const searchText = ref('')
const workoutName = ref('')
const exercises = ref<Exercise[]>([])
const saving = ref(false)
const durationHours = ref(0)
const durationMinutes = ref(0)
let timerHandle: number | null = null

function formatDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const workoutDate = ref(formatDateStr(new Date()))
const today = new Date()

let wasPopupOpen = false
function onDateConfirm(date: Date) {
  workoutDate.value = formatDateStr(date)
  showDatePicker.value = false
  if (wasPopupOpen) {
    wasPopupOpen = false
    setTimeout(() => { showNamePopup.value = true }, 100)
  }
}

const defaultWorkoutName = computed(() => {
  const d = new Date(workoutDate.value)
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  return `${d.getMonth() + 1}月${d.getDate()}日 周${weekDays[d.getDay()]}训练`
})

const formattedTime = computed(() => {
  const h = Math.floor(elapsedSeconds.value / 3600)
  const m = Math.floor((elapsedSeconds.value % 3600) / 60)
  const s = elapsedSeconds.value % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const filteredExercises = computed(() => {
  if (!searchText.value) return exercises.value
  return exercises.value.filter(e => e.name.includes(searchText.value))
})

const workoutSummary = computed(() => {
  if (!session.value) return { exerciseCount: 0, totalSets: 0, totalVolume: 0 }
  let totalSets = 0
  let totalVolume = 0
  for (const we of session.value.exercises) {
    if (we.sets && we.sets.length > 0) {
      totalSets += we.sets.length
      totalVolume += we.sets.reduce((sum, s) => sum + s.weightKg * s.reps, 0)
    }
  }
  return {
    exerciseCount: session.value.exercises.length,
    totalSets,
    totalVolume
  }
})

// Debounced set sync to backend (fires 800ms after last stepper change)
let syncTimers: Record<string, number> = {}
function scheduleSetSync(weId: number, set: WorkoutSet) {
  const key = `${weId}_${set.id}`
  if (syncTimers[key]) clearTimeout(syncTimers[key])
  syncTimers[key] = window.setTimeout(() => {
    saveSet(weId, set)
  }, 800)
}

async function saveSet(weId: number, set: WorkoutSet) {
  if (!session.value?.id || session.value.id <= 0) return
  try {
    await sessionsApi.updateSet(session.value.id, weId, set.id, {
      weightKg: set.weightKg,
      reps: set.reps,
      rpe: set.rpe,
      isWarmup: set.isWarmup
    })
  } catch { /* offline — values saved in local state */ }
}

function startTimer() {
  timerHandle = window.setInterval(() => {
    elapsedSeconds.value++
  }, 1000)
}

async function startNewSession() {
  showNamePopup.value = false
  const name = workoutName.value.trim() || defaultWorkoutName.value
  saving.value = true
  try {
    const res = await sessionsApi.createSession({ name, startedAt: workoutDate.value + 'T00:00:00' })
    if (res.data.code === 200) {
      session.value = {
        ...res.data.data,
        exercises: []
      }
      startTimer()
    }
  } catch {
    showToast({ message: '创建训练失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  } finally {
    saving.value = false
  }
}

async function addExercise(exerciseId: number, exerciseName: string) {
  if (!session.value) return
  const sid = session.value.id
  try {
    const res = await sessionsApi.addExercise(sid, exerciseId)
    if (res.data.code === 200) {
      const we = res.data.data
      session.value.exercises.push({
        id: we.id,
        workoutSessionId: sid,
        exerciseId: we.exerciseId,
        exerciseName,
        sortOrder: we.sortOrder,
        notes: null,
        sets: []
      })
    }
  } catch {
    showToast({ message: '添加失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
  showExerciseSheet.value = false
  searchText.value = ''
}

async function addSet(workoutExerciseId: number) {
  const we = session.value?.exercises.find(e => e.id === workoutExerciseId)
  if (!we || !session.value) return
  const lastSet = we.sets[we.sets.length - 1]
  const weightKg = lastSet?.weightKg ?? 0
  const reps = lastSet?.reps ?? 0
  const rpe = lastSet?.rpe ?? 7

  try {
    const sid = session.value.id
    const res = await sessionsApi.addSet(sid, we.id, { weightKg, reps, rpe })
    if (res.data.code === 200) {
      const s = res.data.data
      we.sets.push({
        id: s.id,
        workoutExerciseId: we.id,
        setNumber: s.setNumber,
        weightKg: typeof s.weightKg === 'number' ? s.weightKg : Number(s.weightKg),
        reps: s.reps,
        rpe: typeof s.rpe === 'number' ? s.rpe : (s.rpe != null ? Number(s.rpe) : null),
        isWarmup: s.isWarmup
      })
    }
  } catch {
    showToast({ message: '添加失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
}

async function removeSet(workoutExerciseId: number, setId: number) {
  const we = session.value?.exercises.find(e => e.id === workoutExerciseId)
  if (!we) return
  we.sets = we.sets.filter(s => s.id !== setId)
  if (session.value?.id) {
    try {
      await sessionsApi.deleteSet(session.value.id, workoutExerciseId, setId)
    } catch { /* */ }
  }
}

// Watch all sets for changes and sync to backend
watch(
  () => {
    if (!session.value) return []
    return session.value.exercises.flatMap(we =>
      we.sets.map(s => ({ weId: we.id, setId: s.id, weightKg: s.weightKg, reps: s.reps, rpe: s.rpe }))
    )
  },
  (newSets, oldSets) => {
    if (!oldSets || oldSets.length === 0) return
    for (let i = 0; i < newSets.length; i++) {
      const ns = newSets[i]
      const os = oldSets[i]
      if (!os) continue
      if (ns.weightKg !== os.weightKg || ns.reps !== os.reps || ns.rpe !== os.rpe) {
        const set = session.value?.exercises
          .find(e => e.id === ns.weId)
          ?.sets.find(s => s.id === ns.setId)
        if (set) scheduleSetSync(ns.weId, set)
      }
    }
  },
  { deep: true }
)

function toggleExercise(_id: number) {}

function handleEndSession() {
  durationHours.value = Math.floor(elapsedSeconds.value / 3600)
  durationMinutes.value = Math.floor((elapsedSeconds.value % 3600) / 60)
  showEndPopup.value = true
}

async function confirmEndSession() {
  ending.value = true
  // Flush pending set saves
  Object.values(syncTimers).forEach(t => clearTimeout(t))
  syncTimers = {}
  // Save all dirty sets
  if (session.value) {
    for (const we of session.value.exercises) {
      for (const set of we.sets) {
        if (set.weightKg > 0) {
          try { await saveSet(we.id, set) } catch { /* */ }
        }
      }
    }
    const totalMinutes = durationHours.value * 60 + durationMinutes.value
    try {
      await sessionsApi.endSession(session.value.id, totalMinutes)
    } catch { /* */ }
  }
  if (timerHandle) clearInterval(timerHandle)
  showToast({ message: '训练结束', type: 'success', icon: false, wordBreak: 'break-all' })
  session.value = null
  elapsedSeconds.value = 0
  showEndPopup.value = false
  ending.value = false
  router.push('/workout/history')
}

onMounted(async () => {
  try {
    const { default: client } = await import('@/api/client')
    const res = await client.get('/exercises?size=200')
    if (res.data.code === 200) {
      exercises.value = res.data.data.records
    }
  } catch { /* use empty list */ }
})
</script>

<style scoped>
.workout-active-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.workout-content {
  padding-bottom: 80px;
}

.timer-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
}

.timer {
  font-size: 24px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #1989fa;
}

.session-name {
  font-size: 14px;
  color: var(--color-text-secondary);
}

.sets-table {
  margin: 12px 0;
}

.set-header-row, .set-row {
  display: flex;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
  gap: 4px;
}

.set-header-row {
  color: var(--color-text-secondary);
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 8px;
}

.col-set { width: 28px; text-align: center; flex-shrink: 0; }
.col-weight { flex: 1; min-width: 0; display: flex; justify-content: center; }
.col-reps { flex: 1; min-width: 0; display: flex; justify-content: center; }
.col-rpe { flex: 1; min-width: 0; display: flex; justify-content: center; }
.col-del { width: 24px; text-align: center; flex-shrink: 0; }

.bottom-actions {
  padding: 16px;
  padding-bottom: 0;
}

.add-exercise-fab {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #1989fa;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(25, 137, 250, 0.4);
  z-index: 10;
}

.empty-workout {
  padding: 40px 16px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.start-banner {
  text-align: center;
  padding: 40px 0 32px;
}

.start-banner h2 {
  font-size: 24px;
  font-weight: 700;
  margin-top: 12px;
}

.start-hint {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.start-form {
  flex: 1;
}

.start-form .van-button {
  margin-top: 20px;
}

.name-popup h3 {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
}

.name-popup-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.exercise-search {
  padding: 12px 16px;
  max-height: 60vh;
  overflow-y: auto;
}

.exercise-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border);
}

.muscle-tag {
  font-size: 11px;
  color: var(--color-text-secondary);
  background: var(--color-bg);
  padding: 2px 8px;
  border-radius: 4px;
}

.end-session-popup {
  text-align: center;
}

.end-title {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 20px;
}

.end-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.end-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  background: var(--color-bg);
  border-radius: 10px;
}

.end-stat-wide {
  grid-column: span 2;
}

.duration-editor {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin: 4px 0;
}

.duration-unit {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-right: 8px;
}

.end-stat-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text);
}

.end-stat-value small {
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-secondary);
  margin-left: 2px;
}

.end-stat-label {
  font-size: 11px;
  color: var(--color-text-secondary);
}

.end-divider {
  height: 1px;
  background: var(--color-border);
  margin: 20px 0;
}

.end-exercise-summary {
  text-align: left;
  max-height: 160px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.end-exercise-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 14px;
}

.end-ex-name {
  font-weight: 500;
}

.end-ex-detail {
  color: var(--color-text-secondary);
  font-size: 13px;
}

.end-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
