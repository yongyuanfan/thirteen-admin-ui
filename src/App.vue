<template>
  <router-view />
</template>

<script setup lang="ts">
import useSettingsStore from '@/store/modules/settings'
import useLockStore from '@/store/modules/lock'
import { handleThemeStyle } from '@/utils/theme'

const router = useRouter()
const lockStore = useLockStore()

function handleStorage(event: StorageEvent): void {
  if (event.key !== 'screen-lock') return
  lockStore.isLock = event.newValue === 'true'
  if (lockStore.isLock && router.currentRoute.value.path !== '/lock') {
    router.replace('/lock')
  }
}

onMounted(() => {
  window.addEventListener('storage', handleStorage)
  nextTick(() => {
    // 初始化主题样式
    handleThemeStyle(useSettingsStore().theme)
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', handleStorage)
})
</script>
