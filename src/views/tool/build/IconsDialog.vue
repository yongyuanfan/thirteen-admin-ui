<template>
  <div class="icon-dialog">
    <el-dialog
      v-model="value"
      width="980px"
      :close-on-click-modal="false"
      :modal-append-to-body="false"
      @open="onOpen"
      @close="onClose"
    >
      <template #header>
        选择图标
        <el-input
          v-model="key"
          size="small"
          :style="{ width: '260px' }"
          placeholder="请输入图标名称"
          :prefix-icon="resolveIcon('search')"
          clearable
        />
      </template>
      <ul class="icon-ul">
        <li
          v-for="icon in iconList"
          :key="icon"
          :class="active === icon ? 'active-item' : ''"
          @click="onSelect(icon)"
        >
          <div>
            <Icon :name="icon" :size="30" />
            <div>{{ icon }}</div>
          </div>
        </li>
      </ul>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import menuIcons from '@/components/Icon/menu-icons'
import { resolveIcon } from '@/components/Icon/resolve'

const iconList = ref<string[]>([...menuIcons])
const key = ref('')
const active = ref('')
const emit = defineEmits<{ select: [icon: string] }>()
const value = defineModel<boolean>()

function onOpen(): void {}
function onClose(): void {}

function onSelect(icon: string): void {
  active.value = icon
  emit('select', icon)
  if (value.value !== undefined) {
    value.value = false
  }
}

watch(key, (val: string) => {
  if (val) {
    iconList.value = menuIcons.filter(name => name.includes(val))
  } else {
    iconList.value = [...menuIcons]
  }
})
</script>

<style lang="scss" scoped>
.icon-ul {
  margin: 0;
  padding: 0;
  font-size: 0;

  li {
    list-style-type: none;
    text-align: center;
    font-size: 14px;
    display: inline-flex;
    width: 16.66%;
    box-sizing: border-box;
    height: 108px;
    padding: 6px;
    cursor: pointer;
    overflow: hidden;
    align-items: center;
    justify-content: center;

    &:hover {
      background: #f2f2f2;
    }

    &.active-item {
      background: #e1f3fb;
      color: #7a6df0;
    }
  }
}

.icon-dialog {
  :deep() {
    .el-dialog {
      border-radius: 8px;
      margin-bottom: 0;
      margin-top: 4vh !important;
      display: flex;
      flex-direction: column;
      max-height: 92vh;
      overflow: hidden;
      box-sizing: border-box;

      .el-dialog__header {
        padding-top: 14px;
      }

      .el-dialog__body {
        margin: 0 20px 20px 20px;
        padding: 0;
        overflow: auto;
      }
    }
  }
}
</style>
