<template>
  <div class="page-container--no-tabbar">
    <AppHeader title="训练详情" :show-back="true" />

    <div v-if="session" class="detail-content">
      <div class="card">
        <h3>{{ session.name || '未命名训练' }}</h3>
        <p class="detail-date">{{ formatDate(session.startedAt) }}</p>
        <p v-if="session.notes" class="detail-notes">{{ session.notes }}</p>
      </div>

      <div v-for="we in session.exercises" :key="we.id" class="card">
        <h4>{{ we.exerciseName }}</h4>
        <table class="sets-table">
          <thead>
            <tr>
              <th>组</th>
              <th>重量</th>
              <th>次数</th>
              <th>RPE</th>
              <th>容量</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="set in we.sets" :key="set.id" :class="{ warmup: set.isWarmup }">
              <td>{{ set.setNumber }}{{ set.isWarmup ? 'W' : '' }}</td>
              <td>{{ set.weightKg }} kg</td>
              <td>{{ set.reps }}</td>
              <td>{{ set.rpe ?? '-' }}</td>
              <td>{{ set.weightKg * set.reps }} kg</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="detail-actions">
        <van-button block type="primary" @click="repeatWorkout">再次训练</van-button>
        <van-button block plain type="danger" @click="handleDelete">删除此训练</van-button>
      </div>
    </div>

    <van-loading v-else class="loading-center" />

    <ConfirmPopup
      v-model:show="showDeleteConfirm"
      title="删除训练记录"
      message="删除后将无法恢复，确定要删除吗？"
      confirm-text="确认删除"
      cancel-text="取消"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { sessionsApi } from '@/api/sessions'
import AppHeader from '@/components/common/AppHeader.vue'
import ConfirmPopup from '@/components/common/ConfirmPopup.vue'
import type { WorkoutSession } from '@/types/models'

const route = useRoute()
const router = useRouter()
const session = ref<WorkoutSession | null>(null)
const showDeleteConfirm = ref(false)

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

function repeatWorkout() {
  router.push('/workout/active')
}

function handleDelete() {
  showDeleteConfirm.value = true
}

async function confirmDelete() {
  const id = Number(route.params.id)
  try {
    await sessionsApi.deleteSession(id)
    showToast({ message: '已删除', type: 'success', icon: false, wordBreak: 'break-all' })
    router.replace('/workout/history')
  } catch {
    showToast({ message: '删除失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
}

onMounted(async () => {
  const id = route.params.id as string
  try {
    const res = await sessionsApi.getSession(Number(id))
    if (res.data.code === 200) {
      session.value = res.data.data
    }
  } catch { /* handle error */ }
})
</script>

<style scoped>
.detail-content {
  padding-bottom: 20px;
}

.detail-date {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.detail-notes {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-top: 8px;
}

.sets-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 8px;
  font-size: 13px;
}

.sets-table th {
  text-align: left;
  color: var(--color-text-secondary);
  padding: 4px 0;
  border-bottom: 1px solid var(--color-border);
}

.sets-table td {
  padding: 6px 0;
  border-bottom: 1px solid var(--color-border);
}

.warmup td {
  color: var(--color-text-secondary);
}

.detail-actions {
  padding: 16px;
}

.loading-center {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}
</style>
