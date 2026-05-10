<template>
  <div class="page-container">
    <AppHeader title="数据统计" />

    <div class="stats-summary">
      <div class="stat-card">
        <span class="stat-value">{{ summary.sessionsThisMonth }}</span>
        <span class="stat-label">本月训练次数</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ summary.volumeThisWeek }} kg</span>
        <span class="stat-label">本周训练容量</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ summary.currentStreak }} 天</span>
        <span class="stat-label">连续训练天数</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ summary.totalPRs }}</span>
        <span class="stat-label">个人纪录</span>
      </div>
    </div>

    <div class="card">
      <h3>训练容量趋势</h3>
      <div class="chart-container" v-if="volumeData.length > 0">
        <Line :data="volumeChartData" :options="chartOptions" />
      </div>
      <van-empty v-else description="还没有训练数据" />
    </div>

    <div class="card">
      <h3>力量进步</h3>
      <van-field v-model="selectedExercise" readonly label="选择动作" placeholder="选择一个动作查看力量趋势" @click="showExercisePicker = true" />
      <div class="chart-container" v-if="strengthData.length > 0">
        <Line :data="strengthChartData" :options="chartOptions" />
      </div>
      <van-empty v-else description="选择动作查看数据" />
    </div>

    <van-action-sheet v-model:show="showExercisePicker" title="选择动作">
      <div class="picker-list">
        <div v-for="ex in exercises" :key="ex.id" class="picker-item" @click="selectExercise(ex)">
          <span>{{ ex.name }}</span>
          <van-tag plain size="small">{{ ex.muscleGroup }}</van-tag>
        </div>
      </div>
    </van-action-sheet>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { statsApi } from '@/api/stats'
import { exercisesApi } from '@/api/exercises'
import AppHeader from '@/components/common/AppHeader.vue'
import type { Exercise, DashboardSummary, VolumeStats, StrengthStats } from '@/types/models'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const summary = ref<DashboardSummary>({ sessionsThisMonth: 0, volumeThisWeek: 0, currentStreak: 0, totalPRs: 0, lastSession: null })
const volumeData = ref<VolumeStats[]>([])
const strengthData = ref<StrengthStats[]>([])
const exercises = ref<Exercise[]>([])
const selectedExercise = ref('')
const selectedExerciseId = ref<number | null>(null)
const showExercisePicker = ref(false)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } }
}

const volumeChartData = computed(() => ({
  labels: volumeData.value.map(v => v.date),
  datasets: [{
    label: '训练容量 (kg)',
    data: volumeData.value.map(v => v.volume),
    borderColor: '#1989fa',
    backgroundColor: 'rgba(25, 137, 250, 0.1)',
    fill: true,
    tension: 0.3
  }]
}))

const strengthChartData = computed(() => ({
  labels: strengthData.value.map(s => s.date),
  datasets: [{
    label: '预估1RM (kg)',
    data: strengthData.value.map(s => s.estimatedOneRM),
    borderColor: '#07c160',
    backgroundColor: 'rgba(7, 193, 96, 0.1)',
    fill: true,
    tension: 0.3
  }]
}))

function selectExercise(ex: Exercise) {
  selectedExercise.value = ex.name
  selectedExerciseId.value = ex.id
  showExercisePicker.value = false
  loadStrengthData()
}

async function loadStrengthData() {
  if (!selectedExerciseId.value) return
  try {
    const res = await statsApi.getStrength(selectedExerciseId.value)
    if (res.data.code === 200) {
      strengthData.value = res.data.data
    }
  } catch { /* */ }
}

onMounted(async () => {
  try {
    const [summaryRes, volumeRes, exercisesRes] = await Promise.all([
      statsApi.getSummary(),
      statsApi.getVolume({ period: 'week' }),
      exercisesApi.getExercises({ size: 200 })
    ])
    if (summaryRes.data.code === 200) summary.value = summaryRes.data.data
    if (volumeRes.data.code === 200) volumeData.value = volumeRes.data.data
    if (exercisesRes.data.code === 200) exercises.value = exercisesRes.data.data.records
  } catch { /* */ }
})
</script>

<style scoped>
.stats-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 1px 2px rgba(0,0,0,0.06);
}

.stat-value {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: #1989fa;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.chart-container {
  height: 200px;
  margin-top: 12px;
}

.picker-list {
  max-height: 50vh;
  overflow-y: auto;
}

.picker-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border);
}
</style>
