<template>
  <div class="screenfull" @click="toggle">
    <Icon :name="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
  </div>
</template>

<script setup lang="ts">
import { useFullscreen } from '@vueuse/core'

const { isFullscreen, toggle } = useFullscreen()
</script>

<style lang='scss' scoped>
.screenfull {
  display: flex;
  align-items: center;
  height: 100%;
}
</style>
