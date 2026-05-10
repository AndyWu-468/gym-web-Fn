<template>
  <div class="page-container">
    <AppHeader title="身体数据" :show-back="true" />

    <div class="card">
      <h3>体重趋势</h3>
      <div class="chart-container" v-if="measurements.length > 0">
        <Line :data="weightChartData" :options="chartOptions" />
      </div>
      <van-empty v-else description="还没有记录" />
    </div>

    <div class="measurement-history" v-if="measurements.length > 0">
      <div v-for="m in measurements" :key="m.id" class="measurement-row">
        <div class="m-date">{{ formatDate(m.measuredAt) }}</div>
        <div class="m-values">
          <span v-if="m.weightKg">体重: {{ m.weightKg }} kg</span>
          <span v-if="m.bodyFatPercentage">体脂: {{ m.bodyFatPercentage }}%</span>
        </div>
        <van-icon name="cross" @click="deleteMeasurement(m.id)" />
      </div>
    </div>

    <div class="fab-button" @click="showForm = true">
      <van-icon name="plus" size="24" color="#fff" />
    </div>

    <van-popup v-model:show="showForm" position="bottom" round :style="{ height: '80vh' }">
      <div class="form-popup">
        <h3>记录身体数据</h3>
        <van-form @submit="handleSave">
          <van-cell-group inset>
            <van-field v-model="form.weightKg" name="weight" label="体重(kg)" type="number" placeholder="0.0" />
            <van-field v-model="form.bodyFatPercentage" name="bodyFat" label="体脂率(%)" type="number" placeholder="0.0" />
          </van-cell-group>

          <van-collapse>
            <van-collapse-item title="身体围度 (cm)">
              <van-field v-model="form.chestCm" label="胸围" type="number" />
              <van-field v-model="form.waistCm" label="腰围" type="number" />
              <van-field v-model="form.hipCm" label="臀围" type="number" />
              <van-field v-model="form.leftArmCm" label="左臂" type="number" />
              <van-field v-model="form.rightArmCm" label="右臂" type="number" />
              <van-field v-model="form.leftThighCm" label="左大腿" type="number" />
              <van-field v-model="form.rightThighCm" label="右大腿" type="number" />
              <van-field v-model="form.leftCalfCm" label="左小腿" type="number" />
              <van-field v-model="form.rightCalfCm" label="右小腿" type="number" />
            </van-collapse-item>
          </van-collapse>

          <van-field v-model="form.measuredAt" label="日期" type="date" />

          <div class="form-actions">
            <van-button block type="primary" native-type="submit">保存</van-button>
          </div>
        </van-form>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { showToast } from 'vant'
import { measurementsApi } from '@/api/measurements'
import AppHeader from '@/components/common/AppHeader.vue'
import type { BodyMeasurement } from '@/types/models'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const measurements = ref<BodyMeasurement[]>([])
const showForm = ref(false)

const form = reactive({
  weightKg: null as number | null,
  bodyFatPercentage: null as number | null,
  chestCm: null as number | null,
  waistCm: null as number | null,
  hipCm: null as number | null,
  leftArmCm: null as number | null,
  rightArmCm: null as number | null,
  leftThighCm: null as number | null,
  rightThighCm: null as number | null,
  leftCalfCm: null as number | null,
  rightCalfCm: null as number | null,
  measuredAt: new Date().toISOString().split('T')[0]
})

const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true } } }

const weightChartData = computed(() => ({
  labels: [...measurements.value].reverse().map(m => m.measuredAt),
  datasets: [
    {
      label: '体重 (kg)',
      data: [...measurements.value].reverse().map(m => m.weightKg),
      borderColor: '#1989fa',
      tension: 0.3,
      yAxisID: 'y'
    },
    {
      label: '体脂率 (%)',
      data: [...measurements.value].reverse().map(m => m.bodyFatPercentage),
      borderColor: '#ee0a24',
      tension: 0.3,
      yAxisID: 'y1'
    }
  ]
}))

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

async function loadData() {
  try {
    const res = await measurementsApi.getMeasurements({ page: 1, size: 50 })
    if (res.data.code === 200) {
      measurements.value = res.data.data.records
    }
  } catch { /* */ }
}

async function deleteMeasurement(id: number) {
  try {
    await measurementsApi.deleteMeasurement(id)
    measurements.value = measurements.value.filter(m => m.id !== id)
    showToast({ message: '已删除', type: 'success', icon: false, wordBreak: 'break-all' })
  } catch { /* */ }
}

async function handleSave() {
  try {
    const data: Record<string, unknown> = {}
    Object.entries(form).forEach(([key, val]) => { if (val !== null && val !== '') data[key] = val })
    await measurementsApi.createMeasurement(data as any)
    showToast({ message: '保存成功', type: 'success', icon: false, wordBreak: 'break-all' })
    showForm.value = false
    loadData()
  } catch {
    showToast({ message: '保存失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
}

onMounted(loadData)
</script>

<style scoped>
.chart-container {
  height: 200px;
  margin-top: 8px;
}

.measurement-history {
  padding: 0 16px;
}

.measurement-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
  background: #fff;
  padding: 10px 16px;
  margin-bottom: 1px;
}

.m-date { font-size: 13px; color: var(--color-text-secondary); }
.m-values { display: flex; gap: 12px; font-size: 13px; }

.fab-button {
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
}

.form-popup {
  padding: 20px 0;
  height: 100%;
  overflow-y: auto;
}

.form-popup h3 {
  text-align: center;
  margin-bottom: 16px;
}

.form-actions {
  padding: 16px;
}
</style>
