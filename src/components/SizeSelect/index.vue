<template>
  <el-dropdown class="size-select" trigger="click" @command="handleSetSize">
    <div class="size-icon--style">
      <Icon className="size-icon" name="scaling" />
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="item of sizeOptions" :key="item.value" :disabled="size === item.value" :command="item.value">
          {{ item.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import useAppStore from "@/store/modules/app"

interface SizeOption {
  label: string
  value: 'large' | 'default' | 'small'
}

const appStore = useAppStore()
const size = computed(() => appStore.size)
const { proxy } = getCurrentInstance()
const sizeOptions = ref<SizeOption[]>([
  { label: "较大", value: "large" },
  { label: "默认", value: "default" },
  { label: "稍小", value: "small" },
])

function handleSetSize(size: 'large' | 'default' | 'small'): void {
  proxy.$modal.loading("正在设置布局大小，请稍候...")
  appStore.setSize(size)
  setTimeout(() => {
    window.location.reload()
  }, 1000)
}
</script>

<style lang='scss' scoped>
.size-select {
  display: flex;
  align-items: center;
  height: 100%;
}

.size-icon--style {
  display: flex;
  align-items: center;
  height: 100%;
  margin: 0 -8px;
  padding: 0 8px;
}
</style>
