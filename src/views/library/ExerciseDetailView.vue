<template>
  <div class="page-container--no-tabbar">
    <AppHeader title="动作详情" :show-back="true">
      <template #right>
        <van-icon name="edit" @click="$router.push(`/library/exercise/${exercise?.id}/edit`)" />
      </template>
    </AppHeader>

    <div v-if="exercise" class="detail-content">
      <div class="exercise-image" v-if="exercise.imageUrl">
        <img :src="exercise.imageUrl" :alt="exercise.name" />
      </div>

      <div class="card">
        <h2>{{ exercise.name }}</h2>
        <div class="tags">
          <van-tag plain type="primary" size="medium">{{ exercise.muscleGroup }}</van-tag>
          <van-tag plain size="medium" v-if="exercise.equipmentNeeded">{{ exercise.equipmentNeeded }}</van-tag>
        </div>
      </div>

      <div class="card" v-if="exercise.description">
        <h3>描述</h3>
        <p class="desc-text">{{ exercise.description }}</p>
      </div>

      <div class="card" v-if="exercise.instructions">
        <h3>动作要领</h3>
        <p class="desc-text">{{ exercise.instructions }}</p>
      </div>

      <div class="detail-actions">
        <van-button block plain type="danger" @click="handleDelete">删除此动作</van-button>
      </div>
    </div>

    <van-loading v-else class="loading-center" />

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
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { exercisesApi } from '@/api/exercises'
import AppHeader from '@/components/common/AppHeader.vue'
import ConfirmPopup from '@/components/common/ConfirmPopup.vue'
import type { Exercise } from '@/types/models'

const route = useRoute()
const router = useRouter()
const exercise = ref<Exercise | null>(null)
const showDeleteConfirm = ref(false)

function handleDelete() {
  showDeleteConfirm.value = true
}

async function confirmDelete() {
  const id = Number(route.params.id)
  try {
    await exercisesApi.deleteExercise(id)
    showToast({ message: '已删除', type: 'success', icon: false, wordBreak: 'break-all' })
    router.replace('/library')
  } catch {
    showToast({ message: '删除失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  }
}

onMounted(async () => {
  const id = route.params.id as string
  try {
    const res = await exercisesApi.getExercise(Number(id))
    if (res.data.code === 200) {
      exercise.value = res.data.data
    }
  } catch { /* */ }
})
</script>

<style scoped>
.detail-content {
  padding-bottom: 20px;
}

.exercise-image {
  width: 100%;
  aspect-ratio: 16/9;
  overflow: hidden;
  background: var(--color-bg);
}

.exercise-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.tags {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.desc-text {
  font-size: 14px;
  line-height: 1.6;
  color: var(--color-text);
  margin-top: 8px;
  white-space: pre-wrap;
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
