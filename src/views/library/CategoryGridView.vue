<template>
  <div class="page-container">
    <AppHeader title="动作库">
      <template #right>
        <van-icon name="plus" size="20" @click="$router.push('/library/exercise/new')" />
      </template>
    </AppHeader>

    <van-search v-model="searchText" placeholder="搜索动作" @search="onSearch" />

    <div class="category-grid">
      <div v-for="cat in categories" :key="cat.id" class="category-card" @click="$router.push(`/library/category/${cat.id}`)">
        <van-icon :name="cat.icon || 'label-o'" size="28" color="#1989fa" />
        <span class="cat-name">{{ cat.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { categoriesApi } from '@/api/categories'
import AppHeader from '@/components/common/AppHeader.vue'
import type { ExerciseCategory } from '@/types/models'

const router = useRouter()
const categories = ref<ExerciseCategory[]>([])
const searchText = ref('')

function onSearch() {
  if (searchText.value.trim()) {
    router.push(`/library/category/0?search=${encodeURIComponent(searchText.value)}`)
  }
}

onMounted(async () => {
  try {
    const res = await categoriesApi.getCategories()
    if (res.data.code === 200) {
      categories.value = res.data.data
    }
  } catch { /* use defaults */ }
})
</script>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
  padding: 16px;
}

.category-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px 12px;
  text-align: center;
  box-shadow: 0 1px 2px rgba(0,0,0,0.06);
}

.cat-name {
  display: block;
  margin-top: 8px;
  font-size: 14px;
  font-weight: 500;
}
</style>
