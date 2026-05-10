<template>
  <van-nav-bar :title="title" :left-arrow="showBack" :fixed="true" :placeholder="true" @click-left="$router.back()">
    <template v-if="$slots.right" #right>
      <slot name="right" />
    </template>
  </van-nav-bar>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  showBack?: boolean
}>()
</script>
