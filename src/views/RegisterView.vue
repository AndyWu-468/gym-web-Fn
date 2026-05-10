<template>
  <div class="register-page">
    <AppHeader title="注册" :show-back="true" />

    <van-form @submit="handleRegister">
      <van-cell-group inset>
        <van-field v-model="username" name="username" label="用户名" placeholder="请输入用户名" :rules="[{ required: true, message: '请输入用户名' }]" />
        <van-field v-model="password" name="password" type="password" label="密码" placeholder="请输入密码（至少6位）" :rules="[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6位' }]" />
        <van-field v-model="confirmPassword" name="confirmPassword" type="password" label="确认密码" placeholder="请再次输入密码" :rules="[{ required: true, message: '请确认密码' }, { validator: checkPassword, message: '两次密码不一致' }]" />
      </van-cell-group>

      <div class="register-actions">
        <van-button block type="primary" native-type="submit" :loading="loading">注册</van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useAuthStore } from '@/stores/authStore'
import AppHeader from '@/components/common/AppHeader.vue'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)

function checkPassword() {
  return password.value === confirmPassword.value
}

async function handleRegister() {
  if (password.value !== confirmPassword.value) {
    showToast({ message: '两次密码不一致', type: 'fail', icon: false, wordBreak: 'break-all' })
    return
  }
  loading.value = true
  try {
    const result = await authStore.register(username.value, password.value)
    if (result.code === 200) {
      showToast({ message: '注册成功，请登录', type: 'success', icon: false, wordBreak: 'break-all' })
      router.push('/login')
    } else {
      showToast({ message: result.message, type: 'fail', icon: false, wordBreak: 'break-all' })
    }
  } catch {
    showToast({ message: '注册失败，请检查网络', type: 'fail', icon: false, wordBreak: 'break-all' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.register-actions {
  margin-top: 24px;
  padding: 0 16px;
}
</style>
