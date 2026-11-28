import router from './router'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken, isLoggedOut } from '@/utils/auth'
import { isHttp, isPathMatch } from '@/utils/validate'
import { isRelogin, ensureAccessToken } from '@/utils/request'
import useUserStore from '@/store/modules/user'
import useLockStore from '@/store/modules/lock'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login', '/register']

const isWhiteList = (path: string): boolean => {
  return whiteList.some((pattern: string) => isPathMatch(pattern, path))
}

router.beforeEach(async (to, from) => {
  NProgress.start()
  if (getToken()) {
    to.meta.title && useSettingsStore().setTitle(to.meta.title as string)
    const isLock = useLockStore().isLock || localStorage.getItem('screen-lock') === 'true'

    if (to.path === '/login') {
      NProgress.done()
      return { path: '/' }
    }
    if (isWhiteList(to.path)) {
      return true
    }
    if (isLock && to.path !== '/lock') {
      NProgress.done()
      return { path: '/lock' }
    }
    if (!isLock && to.path === '/lock') {
      NProgress.done()
      return { path: '/' }
    }
    if (useUserStore().roles.length === 0) {
      isRelogin.show = true
      try {
        // 拉取user_info信息
        await useUserStore().getInfo()
        isRelogin.show = false
        // 根据roles权限生成可访问的路由
        const accessRoutes = await usePermissionStore().generateRoutes()
        accessRoutes.forEach((route: any) => {
          if (!isHttp(route.path)) {
            router.addRoute(route)
          }
        })
        // 重新导航到目标路由，确保动态路由已注册
        return { ...to, replace: true }
      } catch (err) {
        isRelogin.show = false
        await useUserStore().logOut()
        ElMessage.error(typeof err === 'string' ? err : '登录状态已过期，请重新登录')
        return { path: '/login', query: { redirect: to.fullPath } }
      }
    }
    return true
  } else {
    // 没有 access：若仍有 refresh，先静默续期再放行
    if (!isWhiteList(to.path) && !isLoggedOut()) {
      // access token 只在内存中；页面刷新后尝试用 HttpOnly refresh cookie 换发。
      const token = await ensureAccessToken()
      if (token) {
        return { ...to, replace: true }
      }
    }
    if (isWhiteList(to.path)) {
      return true
    }
    NProgress.done()
    return `/login?redirect=${to.fullPath}`
  }
})

router.afterEach(() => {
  NProgress.done()
})
