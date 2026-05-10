<template>
  <div class="page-container">
    <div class="dashboard-header">
      <h2>健身记录</h2>
      <p>{{ todayDate }}</p>
    </div>

    <div class="quick-stats">
      <div class="stat-card">
        <span class="stat-value">{{ stats.sessionsThisMonth }}</span>
        <span class="stat-label">本月训练</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.volumeThisWeek }}kg</span>
        <span class="stat-label">本周容量</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.currentStreak }}天</span>
        <span class="stat-label">连续训练</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.totalPRs }}</span>
        <span class="stat-label">个人记录</span>
      </div>
    </div>

    <div class="card">
      <h3>快捷操作</h3>
      <div class="quick-actions">
        <van-button type="primary" block @click="$router.push('/workout/active')">开始训练</van-button>
        <van-button plain type="primary" block @click="$router.push('/progress/measurements')">记录身体数据</van-button>
      </div>
    </div>

    <div class="card" v-if="recentSessions.length > 0">
      <h3>最近训练</h3>
      <div
        v-for="session in recentSessions"
        :key="session.id"
        class="recent-session-row"
        @click="$router.push(`/workout/history/${session.id}`)"
      >
        <div class="recent-session-info">
          <span class="session-name">{{ session.name || '未命名训练' }}</span>
          <span class="session-meta">
            {{ session.exercises?.length || 0 }} 个动作
            <span v-if="session.endedAt"> · {{ calcDuration(session.startedAt, session.endedAt) }}</span>
          </span>
        </div>
        <div class="recent-session-right">
          <span class="session-date">{{ formatDate(session.startedAt) }}</span>
          <van-icon name="arrow" color="#c8c9cc" size="14" />
        </div>
      </div>
    </div>
    <div class="card" v-else>
      <h3>最近训练</h3>
      <van-empty description="暂无训练记录，快去练一组吧" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { statsApi } from '@/api/stats'
import { sessionsApi } from '@/api/sessions'
import type { DashboardSummary, WorkoutSession } from '@/types/models'

const todayDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })

const stats = ref<DashboardSummary>({
  sessionsThisMonth: 0,
  volumeThisWeek: 0,
  currentStreak: 0,
  totalPRs: 0,
  lastSession: null
})

const recentSessions = ref<WorkoutSession[]>([])

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

function calcDuration(start: string, end: string) {
  const min = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  return min >= 60 ? `${Math.floor(min / 60)} 小时 ${min % 60} 分钟` : `${min} 分钟`
}

onMounted(async () => {
  try {
    const [summaryRes, sessionsRes] = await Promise.all([
      statsApi.getSummary(),
      sessionsApi.getSessions({ page: 1, size: 7 })
    ])
    if (summaryRes.data.code === 200) {
      stats.value = summaryRes.data.data
    }
    if (sessionsRes.data.code === 200) {
      recentSessions.value = sessionsRes.data.data.records
    }
  } catch { /* use defaults */ }
})
</script>

<style scoped>
.dashboard-header {
  padding: 24px 16px 16px;
}

.dashboard-header h2 {
  font-size: 24px;
  font-weight: 700;
}

.dashboard-header p {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.quick-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 0 16px;
  margin-bottom: 12px;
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
  font-size: 22px;
  font-weight: 700;
  color: #1989fa;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.quick-actions {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  flex-direction: column;
}

.recent-session-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border);
}

.recent-session-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.recent-session-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.session-name {
  font-size: 15px;
  font-weight: 600;
}

.session-meta {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.recent-session-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.session-date {
  font-size: 12px;
  color: var(--color-text-secondary);
}
</style>
