<template>
  <div class="icon-body">
    <el-input
      v-model="iconName"
      class="icon-search"
      clearable
      placeholder="请输入图标名称"
      :prefix-icon="resolveIcon('search')"
      @clear="filterIcons"
      @input="filterIcons"
    />
    <div class="icon-list">
      <div class="list-container">
        <div v-for="item in iconList" :key="item" class="icon-item-wrapper" @click="selectedIcon(item)">
          <div :class="['icon-item', { active: activeIcon === item }]">
            <Icon :name="item" class="icon" />
            <span>{{ item }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import menuIcons from '@/components/Icon/menu-icons'
import { resolveIcon } from '@/components/Icon/resolve'

defineProps<{
  activeIcon?: string
}>()

const iconName = ref('')
const iconList = ref([...menuIcons])
const emit = defineEmits<{ selected: [name: string] }>()

function filterIcons(): void {
  if (iconName.value) {
    iconList.value = menuIcons.filter(item => item.includes(iconName.value))
  } else {
    iconList.value = [...menuIcons]
  }
}

function selectedIcon(name: string): void {
  emit('selected', name)
  document.body.click()
}

function reset(): void {
  iconName.value = ''
  iconList.value = [...menuIcons]
}

defineExpose({ reset })
</script>

<style lang="scss" scoped>
.icon-body {
  width: 100%;
  padding: 10px;

  .icon-search {
    position: relative;
    margin-bottom: 5px;
  }

  .icon-list {
    height: 200px;
    overflow: auto;

    .list-container {
      display: flex;
      flex-wrap: wrap;

      .icon-item-wrapper {
        width: calc(100% / 3);
        height: 28px;
        line-height: 28px;
        cursor: pointer;
        display: flex;

        .icon-item {
          display: flex;
          align-items: center;
          max-width: 100%;
          height: 100%;
          padding: 0 5px;
          gap: 4px;

          &:hover {
            background: #ececec;
            border-radius: 5px;
          }

          .icon {
            flex-shrink: 0;
            width: 16px;
            height: 16px;
          }

          span {
            display: inline-block;
            padding-left: 2px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 12px;
          }
        }

        .icon-item.active {
          background: #ececec;
          border-radius: 5px;
        }
      }
    }
  }
}
</style>
