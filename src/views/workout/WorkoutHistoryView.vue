<template>
  <div class="page-container">
    <AppHeader title="训练记录" />

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <van-swipe-cell v-for="session in sessions" :key="session.id">
          <div class="card" @click="$router.push(`/workout/history/${session.id}`)">
            <div class="session-card-header">
              <h4>{{ session.name || '未命名训练' }}</h4>
              <span class="session-date">{{ formatDate(session.startedAt) }}</span>
            </div>
            <div class="session-card-body">
              <span>{{ session.exercises?.length || 0 }} 个动作</span>
              <span v-if="session.endedAt">时长: {{ calcDuration(session.startedAt, session.endedAt) }}</span>
            </div>
          </div>
          <template #right>
            <van-button square type="danger" text="删除" @click="handleDelete(session.id)" />
          </template>
        </van-swipe-cell>
      </van-list>
    </van-pull-refresh>

    <ConfirmPopup
      v-model:show="showDeleteConfirm"
      title="删除训练记录"
      message="删除后将无法恢复"
      confirm-text="确认删除"
      cancel-text="取消"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { showToast } from 'vant'
import { sessionsApi } from '@/api/sessions'
import AppHeader from '@/components/common/AppHeader.vue'
import ConfirmPopup from '@/components/common/ConfirmPopup.vue'
import type { WorkoutSession } from '@/types/models'

const sessions = ref<WorkoutSession[]>([])
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const page = ref(1)
const showDeleteConfirm = ref(false)
const deleteTargetId = ref(0)

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

function calcDuration(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime()
  const min = Math.floor(ms / 60000)
  return min >= 60 ? `${Math.floor(min / 60)} 小时 ${min % 60} 分钟` : `${min} 分钟`
}

function handleDelete(id: number) {
  deleteTargetId.value = id
  showDeleteConfirm.value = true
}

async function confirmDelete() {
  try {
    await sessionsApi.deleteSession(deleteTargetId.value)
    sessions.value = sessions.value.filter(s => s.id !== deleteTargetId.value)
    showToast({ message: '已删除', type: 'success', icon: false, wordBreak: 'break-all' })
  } catch {
    showToast({ message: '删除失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
}

async function onLoad() {
  loading.value = true
  try {
    const res = await sessionsApi.getSessions({ page: page.value, size: 20 })
    if (res.data.code === 200) {
      const data = res.data.data
      sessions.value.push(...data.records)
      if (data.records.length < data.size) finished.value = true
      page.value++
    }
  } catch { finished.value = true } finally {
    loading.value = false
  }
}

async function onRefresh() {
  refreshing.value = true
  page.value = 1
  sessions.value = []
  finished.value = false
  try {
    const res = await sessionsApi.getSessions({ page: 1, size: 20 })
    if (res.data.code === 200) {
      sessions.value = res.data.data.records
    }
  } finally { refreshing.value = false }
}
</script>

<style scoped>
.session-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.session-card-header h4 {
  font-size: 16px;
  font-weight: 600;
}

.session-date {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.session-card-body {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: var(--color-text-secondary);
}
</style>
