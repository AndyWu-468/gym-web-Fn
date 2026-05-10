<template>
  <div class="page-container">
    <AppHeader title="我的" />

    <div class="card">
      <div class="user-info">
        <div class="avatar">{{ user?.displayName?.[0] || user?.username?.[0] || '?' }}</div>
        <div class="user-detail">
          <h3>{{ user?.displayName || user?.username || '用户' }}</h3>
          <p>{{ user?.email || '' }}</p>
        </div>
      </div>
    </div>

    <van-cell-group inset>
      <van-cell title="修改资料" is-link />
      <van-cell title="数据导出" is-link />
      <van-cell title="关于" is-link value="v1.0.0" />
    </van-cell-group>

    <div class="logout-section">
      <van-button block plain type="danger" @click="handleLogout">退出登录</van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showDialog } from 'vant'
import { useAuthStore } from '@/stores/authStore'
import AppHeader from '@/components/common/AppHeader.vue'
import type { User } from '@/types/models'

const router = useRouter()
const authStore = useAuthStore()
const user = ref<User | null>(null)

async function handleLogout() {
  try {
    await showDialog({ title: '确认', message: '确定要退出登录吗？' })
    authStore.logout()
    router.push('/login')
  } catch { /* cancelled */ }
}

onMounted(async () => {
  await authStore.fetchUser()
  user.value = authStore.user
})
</script>

<style scoped>
.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #1989fa;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 600;
}

.user-detail h3 {
  font-size: 17px;
}

.user-detail p {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.logout-section {
  padding: 24px 16px;
}
</style>
