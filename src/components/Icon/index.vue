<template>
  <component
    :is="icon"
    v-if="icon"
    :class="['app-icon', className]"
    :size="size"
    :stroke-width="strokeWidth"
    :color="color || undefined"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { resolveIcon } from './resolve'

const props = withDefaults(defineProps<{
  name?: string
  /** @deprecated use name — kept for svg-icon migration */
  iconClass?: string
  className?: string
  size?: number | string
  strokeWidth?: number | string
  color?: string
}>(), {
  name: '',
  iconClass: '',
  className: '',
  size: '1em',
  strokeWidth: 2,
  color: ''
})

const icon = computed(() => resolveIcon(props.name || props.iconClass))
</script>

<style scoped lang="scss">
.app-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: -0.15em;
}

.app-icon.is-loading {
  animation: app-icon-spin 1s linear infinite;
}

@keyframes app-icon-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
