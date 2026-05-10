<template>
  <van-popup v-model:show="visible" position="center" round :style="{ width: '280px', padding: '28px 24px 20px', textAlign: 'center' }">
    <div class="confirm-icon" :style="{ background: iconBg }">
      <van-icon :name="icon" size="28" color="#fff" />
    </div>
    <h3 class="confirm-title">{{ title }}</h3>
    <p class="confirm-message">{{ message }}</p>
    <div class="confirm-buttons">
      <van-button round plain block @click="onCancel">{{ cancelText }}</van-button>
      <van-button round type="danger" block @click="onConfirm">{{ confirmText }}</van-button>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  show: boolean
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  icon?: string
  iconBg?: string
}>(), {
  title: '确认操作',
  message: '',
  confirmText: '确认',
  cancelText: '取消',
  icon: 'warning-o',
  iconBg: '#ee0a24'
})

const emit = defineEmits<{
  (e: 'update:show', v: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const visible = ref(props.show)

watch(() => props.show, (v) => { visible.value = v })
watch(visible, (v) => { emit('update:show', v) })

function onConfirm() {
  visible.value = false
  emit('confirm')
}
function onCancel() {
  visible.value = false
  emit('cancel')
}
</script>

<style scoped>
.confirm-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.confirm-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 8px;
}

.confirm-message {
  font-size: 13px;
  color: #969799;
  margin-bottom: 20px;
  line-height: 1.5;
}

.confirm-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
