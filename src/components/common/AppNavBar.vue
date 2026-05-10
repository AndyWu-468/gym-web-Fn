<template>
  <van-tabbar v-model="active" :fixed="true" :border="true" :safe-area-inset-bottom="true" active-color="#1989fa" @change="onChange">
    <van-tabbar-item icon="home-o" to="/dashboard">首页</van-tabbar-item>
    <van-tabbar-item icon="gift-o" to="/workout/history">训练记录</van-tabbar-item>
    <van-tabbar-item icon="search" to="/library">动作库</van-tabbar-item>
    <van-tabbar-item icon="chart-trending-o" to="/progress">进度</van-tabbar-item>
    <van-tabbar-item icon="user-o" to="/profile">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const tabToPath: Record<number, string> = {
  0: '/dashboard',
  1: '/workout/history',
  2: '/library',
  3: '/progress',
  4: '/profile'
}

const pathToTab: Record<string, number> = {
  '/dashboard': 0,
  '/workout': 1,
  '/workout/active': 1,
  '/workout/history': 1,
  '/library': 2,
  '/progress': 3,
  '/profile': 4
}

const active = ref(pathToTab[route.path] ?? 0)

watch(() => route.path, (path) => {
  const tab = pathToTab[path]
  if (tab !== undefined) active.value = tab
})

function onChange(tab: number) {
  const path = tabToPath[tab]
  if (path) router.push(path)
}
</script>
