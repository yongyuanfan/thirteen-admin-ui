import axios from 'axios'
import { ElNotification, ElMessage, ElLoading } from 'element-plus'
import { getToken, setAuthTokens, clearAuthTokens, markLoggedOut } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { tansParams, blobValidate } from '@/utils/thirteen'
import { redactBody } from '@/utils/sensitive'
import cache from '@/plugins/cache'
import { saveAs } from 'file-saver'
import useUserStore from '@/store/modules/user'
import type { LoginInfoResult } from '@/types'

let downloadLoadingInstance: ReturnType<typeof ElLoading.service>
// 是否显示重新登录
export const isRelogin = { show: false }

let isRefreshing = false
let refreshWaitQueue: Array<(token: string | null) => void> = []

function notifyRefreshWaiters(token: string | null) {
  refreshWaitQueue.forEach((cb) => cb(token))
  refreshWaitQueue = []
}

function isAuthExemptUrl(url?: string): boolean {
  if (!url) return false
  const path = url.split('?')[0]
  return ['/login', '/refresh', '/logout', '/register', '/captchaImage'].includes(path)
}

function forceLogout(message = '登录状态已过期，请重新登录') {
  clearAuthTokens()
  markLoggedOut()
  try {
    useUserStore().$reset()
  } catch {
    // store 尚未初始化时忽略
  }
  if (!isRelogin.show) {
    isRelogin.show = true
    ElMessage.warning(message)
    location.replace('/#/login')
    location.reload()
  }
  return Promise.reject(new Error(message))
}

/** 使用独立 axios，避免走业务拦截器造成循环 */
function requestRefresh(): Promise<LoginInfoResult> {
  return axios.post(
    import.meta.env.VITE_APP_BASE_API + '/refresh',
    {},
    { headers: { 'Content-Type': 'application/json;charset=utf-8' }, timeout: 10000, withCredentials: true }
  ).then((res: { data: LoginInfoResult }) => {
    const body = res.data
    if (!body || body.code !== 200 || !body.token) {
      return Promise.reject(new Error(body?.msg || 'refresh failed'))
    }
    return body
  })
}

/**
 * 确保有可用的 access token。
 * 默认：已有 access 则直接返回；否则用 refresh 静默续期。
 * forceRefresh=true：忽略现有 access，强制走 /refresh（用于 401 续期）。
 * 失败返回 null；并发调用会排队，只发起一次 /refresh。
 */
export function ensureAccessToken(forceRefresh = false): Promise<string | null> {
  const access = getToken()
  if (access && !forceRefresh) {
    return Promise.resolve(access)
  }
  if (isRefreshing) {
    return new Promise((resolve) => {
      refreshWaitQueue.push((token) => resolve(token))
    })
  }
  isRefreshing = true
  return requestRefresh().then((data) => {
    setAuthTokens(data.token, data.refreshToken, data.expiresIn, data.refreshExpiresIn)
    useUserStore().token = data.token
    isRefreshing = false
    notifyRefreshWaiters(data.token)
    return data.token
  }).catch(() => {
    isRefreshing = false
    clearAuthTokens()
    notifyRefreshWaiters(null)
    return null
  })
}

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: import.meta.env.VITE_APP_BASE_API,
  // 超时
  timeout: 30000,
  // 携带服务端 HttpOnly refresh cookie
  withCredentials: true
})

// request拦截器
service.interceptors.request.use((config: any) => {
  // 是否需要设置 token
  const isToken = (config.headers || {}).isToken === false
  // 是否需要防止数据重复提交
  const isRepeatSubmit = (config.headers || {}).repeatSubmit === false
  // 间隔时间(ms)，小于此时间视为重复提交
  const interval = (config.headers || {}).interval || 1000
  if (getToken() && !isToken) {
    config.headers['Authorization'] = 'Bearer ' + getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
  }
  // get请求映射params参数
  if (config.method === 'get' && config.params) {
    const query = tansParams(config.params).replace(/&$/, '')
    if (query) {
      config.url += (config.url.includes('?') ? '&' : '?') + query
    }
    config.params = {}
  }
  if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {
    const requestObj = {
      url: config.url,
      data: redactBody(config.data),
      time: new Date().getTime()
    }
    const requestSize = Object.keys(JSON.stringify(requestObj)).length // 请求数据大小
    const limitSize = 5 * 1024 * 1024 // 限制存放数据5M
    if (requestSize >= limitSize) {
      console.warn(`[${config.url}]: ` + '请求数据大小超出允许的5M限制，无法进行防重复提交验证。')
      return config
    }
    const sessionObj = cache.session.getJSON('sessionObj')
    if (sessionObj === undefined || sessionObj === null || sessionObj === '') {
      cache.session.setJSON('sessionObj', requestObj)
    } else {
      const s_url = sessionObj.url                // 请求地址
      const s_data = sessionObj.data              // 请求数据
      const s_time = sessionObj.time              // 请求时间
      if (s_data === requestObj.data && requestObj.time - s_time < interval && s_url === requestObj.url) {
        const message = '数据正在处理，请勿重复提交'
        console.warn(`[${s_url}]: ` + message)
        return Promise.reject(new Error(message))
      } else {
        cache.session.setJSON('sessionObj', requestObj)
      }
    }
  }
  return config
}, (error: any) => {
    console.log(error)
    return Promise.reject(error)
})

// 响应拦截器
service.interceptors.response.use((res: any) => {
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default']
    // 二进制数据则直接返回
    if (res.request.responseType ===  'blob' || res.request.responseType ===  'arraybuffer') {
      return res.data
    }
    if (code === 401) {
      const config = res.config || {}
      if (isAuthExemptUrl(config.url) || config._retry) {
        return forceLogout()
      }
      config._retry = true
      return ensureAccessToken(true).then((token) => {
        if (!token) {
          return forceLogout()
        }
        config.headers = config.headers || {}
        config.headers['Authorization'] = 'Bearer ' + token
        return service(config)
      })
    } else if (code === 403) {
      ElMessage({ message: msg, type: 'warning' })
      return Promise.reject(new Error(msg))
    } else if (code === 500) {
      ElMessage({ message: msg, type: 'error' })
      return Promise.reject(new Error(msg))
    } else if (code === 601) {
      ElMessage({ message: msg, type: 'warning' })
      return Promise.reject(new Error(msg))
    } else if (code === 602) {
      import('@/store/modules/lock').then(({ useLockStore }) => {
        useLockStore().lockScreen(window.location.hash.replace(/^#/, '') || '/index')
      })
      if (!window.location.hash.includes('/lock')) {
        window.location.replace('/#/lock')
      }
      return Promise.reject(new Error(msg || '屏幕已锁定'))
    } else if (code === 429) {
      ElMessage({ message: msg, type: 'warning' })
      return Promise.reject(new Error(msg))
    } else if (code !== 200) {
      ElNotification.error({ title: msg })
      return Promise.reject('error')
    } else {
      return  Promise.resolve(res.data)
    }
  },
  (error: any) => {
    console.log('err' + error)
    let { message } = error
    if (message == "Network Error") {
      message = "后端接口连接异常"
    } else if (message.includes("timeout")) {
      message = "系统接口请求超时"
    } else if (message.includes("Request failed with status code")) {
      message = "系统接口" + message.slice(-3) + "异常"
    }
    ElMessage({ message: message, type: 'error', duration: 5 * 1000 })
    return Promise.reject(error)
  }
)

// 通用下载方法
export function download(url: string, params: any, filename: string, config?: any) {
  downloadLoadingInstance = ElLoading.service({ text: "正在下载数据，请稍候", background: "rgba(0, 0, 0, 0.7)", })
  return service.post(url, params, {
    transformRequest: [(params: any) => { return tansParams(params) }],
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    responseType: 'blob',
    timeout: 120000,
    ...config
  }).then(async (data: any) => {
    const isBlob = blobValidate(data)
    if (isBlob) {
      const blob = new Blob([data])
      saveAs(blob, filename)
    } else {
      const resText = await data.text()
      const rspObj = JSON.parse(resText)
      const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default']
      ElMessage.error(errMsg)
    }
    downloadLoadingInstance.close()
  }).catch((r: any) => {
    console.error(r)
    ElMessage.error('下载文件出现错误，请联系管理员！')
    downloadLoadingInstance.close()
  })
}

export default service
