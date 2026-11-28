<template>
  <div v-loading="loading" :style="'height:' + height">
    <iframe 
      :src="url"
      frameborder="no"
      sandbox="allow-scripts allow-forms allow-popups"
      referrerpolicy="no-referrer"
      style="width: 100%; height: 100%"
      scrolling="auto" />
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  src: {
    type: String,
    required: true
  }
})

const height = ref<string>(document.documentElement.clientHeight - 94.5 + "px;")
const loading = ref<boolean>(true)
const url = computed(() => props.src)
let resizeHandler: (() => void) | null = null
let loadingTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  loadingTimer = setTimeout(() => {
    loading.value = false
  }, 300)
  resizeHandler = () => {
    height.value = document.documentElement.clientHeight - 94.5 + "px;"
  }
  window.addEventListener('resize', resizeHandler)
})

onBeforeUnmount(() => {
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
  if (loadingTimer) clearTimeout(loadingTimer)
})
</script>
