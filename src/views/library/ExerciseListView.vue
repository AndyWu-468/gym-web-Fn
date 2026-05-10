<template>
  <div class="page-container">
    <AppHeader title="动作列表" :show-back="true">
      <template #right>
        <van-icon name="plus" @click="$router.push('/library/exercise/new')" />
      </template>
    </AppHeader>

    <van-search v-model="search" placeholder="搜索动作" />

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <van-swipe-cell v-for="exercise in exercises" :key="exercise.id">
          <div class="exercise-card" @click="$router.push(`/library/exercise/${exercise.id}`)">
            <div class="exercise-info">
              <h4>{{ exercise.name }}</h4>
              <div class="exercise-tags">
                <van-tag plain type="primary" size="small">{{ exercise.muscleGroup || '未分类' }}</van-tag>
                <van-tag plain size="small" v-if="exercise.equipmentNeeded">{{ exercise.equipmentNeeded }}</van-tag>
              </div>
            </div>
            <van-icon name="arrow" color="#c8c9cc" />
          </div>
          <template #right>
            <van-button square type="danger" text="删除" @click="handleDelete(exercise.id)" />
          </template>
        </van-swipe-cell>
      </van-list>
    </van-pull-refresh>

    <ConfirmPopup
      v-model:show="showDeleteConfirm"
      title="删除动作"
      message="删除后将无法恢复"
      confirm-text="确认删除"
      cancel-text="取消"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { showToast } from 'vant'
import { exercisesApi } from '@/api/exercises'
import AppHeader from '@/components/common/AppHeader.vue'
import ConfirmPopup from '@/components/common/ConfirmPopup.vue'
import type { Exercise } from '@/types/models'

const route = useRoute()

const exercises = ref<Exercise[]>([])
const search = ref((route.query.search as string) || '')
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const page = ref(1)
const showDeleteConfirm = ref(false)
const deleteTargetId = ref(0)

async function fetchData(reset: boolean) {
  const categoryId = route.params.id as string
  const res = await exercisesApi.getExercises({
    page: reset ? 1 : page.value,
    size: 20,
    categoryId: categoryId !== '0' ? Number(categoryId) : undefined,
    search: search.value || undefined
  })

  if (res.data.code === 200) {
    const data = res.data.data
    if (reset) {
      exercises.value = data.records
    } else {
      exercises.value.push(...data.records)
    }
    if (data.records.length < data.size) finished.value = true
    if (!reset) page.value++
  }
}

async function onLoad() {
  loading.value = true
  await fetchData(false)
  loading.value = false
}
async function onRefresh() {
  refreshing.value = true
  page.value = 1
  finished.value = false
  exercises.value = []
  await fetchData(false)
  refreshing.value = false
}

function handleDelete(id: number) {
  deleteTargetId.value = id
  showDeleteConfirm.value = true
}

async function confirmDelete() {
  try {
    await exercisesApi.deleteExercise(deleteTargetId.value)
    exercises.value = exercises.value.filter(e => e.id !== deleteTargetId.value)
    showToast({ message: '已删除', type: 'success', icon: false, wordBreak: 'break-all' })
  } catch {
    showToast({ message: '删除失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
}
</script>

<style scoped>
.exercise-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #fff;
  border-bottom: 1px solid var(--color-border);
}

.exercise-info h4 {
  font-size: 15px;
  margin-bottom: 4px;
}

.exercise-tags {
  display: flex;
  gap: 6px;
}

.exercise-card .exercise-image-thumb {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  margin-right: 12px;
  background: var(--color-bg);
}
</style>
