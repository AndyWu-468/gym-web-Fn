<template>
  <div class="app-layout">
    <router-view />
    <AppNavBar v-if="showNavBar" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppNavBar from '@/components/common/AppNavBar.vue'

const route = useRoute()
const showNavBar = computed(() => !['WorkoutActive'].includes(route.name as string))
</script>

<style scoped>
.app-layout {
  height: 100%;
}
</style>
