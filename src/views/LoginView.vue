<template>
  <div class="login-page">
    <div class="login-header">
      <h1>Gym Tracker</h1>
      <p>记录你的每一次进步</p>
    </div>

    <van-form @submit="handleLogin">
      <van-cell-group inset>
        <van-field v-model="username" name="username" label="用户名" placeholder="请输入用户名" :rules="[{ required: true, message: '请输入用户名' }]" />
        <van-field v-model="password" name="password" type="password" label="密码" placeholder="请输入密码" :rules="[{ required: true, message: '请输入密码' }]" />
      </van-cell-group>

      <div class="login-actions">
        <van-button block type="primary" native-type="submit" :loading="loading">登录</van-button>
        <van-button block plain type="primary" @click="$router.push('/register')">注册新账号</van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    const result = await authStore.login(username.value, password.value)
    if (result.code === 200) {
      showToast({ message: '登录成功', type: 'success', icon: false, wordBreak: 'break-all' })
      router.push('/dashboard')
    } else {
      showToast({ message: result.message, type: 'fail', icon: false, wordBreak: 'break-all' })
    }
  } catch {
    showToast({ message: '登录失败，请检查网络', type: 'fail', icon: false, wordBreak: 'break-all' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 16px;
  background: #fff;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h1 {
  font-size: 28px;
  color: #1989fa;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 14px;
  color: #969799;
}

.login-actions {
  margin-top: 24px;
  padding: 0 16px;
}

.login-actions .van-button {
  margin-bottom: 12px;
}
</style>
