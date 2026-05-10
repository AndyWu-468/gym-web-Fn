<template>
  <div class="page-container--no-tabbar">
    <AppHeader :title="isNew ? '新增动作' : '编辑动作'" :show-back="true" />

    <div class="edit-form">
      <van-form @submit="handleSave">
        <van-cell-group inset>
          <van-field v-model="form.name" name="name" label="动作名称" placeholder="例如：杠铃卧推" :rules="[{ required: true }]" />
          <van-field v-model="form.muscleGroup" name="muscleGroup" label="目标肌群" placeholder="例如：胸大肌" />
          <van-field v-model="form.equipmentNeeded" name="equipmentNeeded" label="器械" placeholder="例如：杠铃" />
          <van-field v-model="form.description" name="description" label="描述" type="textarea" rows="2" placeholder="动作描述" />
          <van-field v-model="form.instructions" name="instructions" label="动作要领" type="textarea" rows="3" placeholder="逐步说明" />
        </van-cell-group>

        <div class="card">
          <h4>分类</h4>
          <van-radio-group v-model="form.categoryId" direction="horizontal">
            <van-radio v-for="cat in categories" :key="cat.id" :name="cat.id">{{ cat.name }}</van-radio>
          </van-radio-group>
        </div>

        <div class="card">
          <h4>动作图片</h4>
          <van-uploader :after-read="handleUpload" accept="image/*" />
          <img v-if="form.imageUrl" :src="form.imageUrl" class="preview-image" />
        </div>

        <div class="form-actions">
          <van-button block type="primary" native-type="submit" :loading="saving">保存</van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { exercisesApi } from '@/api/exercises'
import { categoriesApi } from '@/api/categories'
import AppHeader from '@/components/common/AppHeader.vue'
import type { ExerciseCategory } from '@/types/models'

const route = useRoute()
const router = useRouter()
const isNew = computed(() => route.name === 'ExerciseCreate')

const categories = ref<ExerciseCategory[]>([])
const saving = ref(false)

const form = reactive({
  name: '',
  categoryId: 1,
  muscleGroup: '',
  equipmentNeeded: '',
  description: '',
  instructions: '',
  imageKey: null as string | null,
  imageUrl: null as string | null
})

function handleUpload(file: any) {
  form.imageUrl = file.content || URL.createObjectURL(file.file)
}

async function handleSave() {
  saving.value = true
  try {
    const data = { ...form }
    if (isNew.value) {
      await exercisesApi.createExercise(data)
    } else {
      await exercisesApi.updateExercise(Number(route.params.id), data)
    }
    showToast({ message: '保存成功', type: 'success', icon: false, wordBreak: 'break-all' })
    router.back()
  } catch {
    showToast({ message: '保存失败', type: 'fail', icon: false, wordBreak: 'break-all' })
  } finally { saving.value = false }
}

onMounted(async () => {
  try {
    const res = await categoriesApi.getCategories()
    if (res.data.code === 200) {
      categories.value = res.data.data
      if (categories.value.length > 0) form.categoryId = categories.value[0].id
    }
  } catch { /* */ }

  if (!isNew.value) {
    try {
      const res = await exercisesApi.getExercise(Number(route.params.id))
      if (res.data.code === 200) {
        const ex = res.data.data
        Object.assign(form, {
          name: ex.name,
          categoryId: ex.categoryId,
          muscleGroup: ex.muscleGroup || '',
          equipmentNeeded: ex.equipmentNeeded || '',
          description: ex.description || '',
          instructions: ex.instructions || '',
          imageKey: ex.imageKey,
          imageUrl: ex.imageUrl
        })
      }
    } catch { /* */ }
  }
})
</script>

<style scoped>
.edit-form {
  padding-bottom: 20px;
}

.form-actions {
  padding: 16px;
}

.preview-image {
  width: 100%;
  margin-top: 8px;
  border-radius: 8px;
}
</style>
