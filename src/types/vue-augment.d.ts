import 'vue'
import 'vue-router'

declare module 'vue' {
  interface ComponentInternalInstance {
    proxy: any
  }

  interface ComponentCustomProperties {
    $modal: any
    $auth: any
    $cache: any
    $tab: any
    $download: any
    $set: (target: any, key: string | number, value: any) => void
    useDict: (...args: any[]) => any
    download: (...args: any[]) => any
    parseTime: (time: any, pattern?: string) => string | null
    resetForm: (formRef: any) => void
    handleTree: (...args: any[]) => any
    addDateRange: (...args: any[]) => any
    getConfigKey: (...args: any[]) => any
    selectDictLabel: (...args: any[]) => any
    selectDictLabels: (...args: any[]) => any
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    /** 菜单名称 */
    title?: string
    /** 菜单图标（Lucide 名或旧菜单别名） */
    icon?: string
    /** 是否不缓存 */
    noCache?: boolean
    /** 外链地址 */
    link?: string
    /** 高亮指定菜单 */
    activeMenu?: string
    /** 是否固定在标签页 */
    affix?: boolean
    /** 是否显示在面包屑 */
    breadcrumb?: boolean
    /** 是否隐藏，部分动态路由会带 */
    hidden?: boolean
  }
}

export {}
