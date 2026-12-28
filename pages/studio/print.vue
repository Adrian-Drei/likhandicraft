<script setup lang="ts">
definePageMeta({ key: route => route.fullPath })
const route = useRoute()
if (route.query.product !== 'calendar') {
  const product = route.query.product === 'clicker' ? 'clicker' : 'name-keychain'
  await navigateTo('/studio/' + product + '/?print=1', { replace: true })
}
useSeoMeta({ title: 'Calendar Stand & Rings | Likhandicraft' })
</script>
<template>
  <div>
    <StudioEditor v-if="route.query.product==='calendar'" product="calendar"/>
  </div>
</template>
