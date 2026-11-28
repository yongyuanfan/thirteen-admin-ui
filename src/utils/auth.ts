import { ref } from 'vue'
import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'
const LegacyRefreshTokenKey = 'Admin-Refresh-Token'
const LoggedOutKey = 'thirteen-logged-out'

export function markLoggedOut(): void {
  localStorage.setItem(LoggedOutKey, '1')
}

export function clearLoggedOut(): void {
  localStorage.removeItem(LoggedOutKey)
}

export function isLoggedOut(): boolean {
  return localStorage.getItem(LoggedOutKey) === '1'
}

// access token 只保存在内存中，避免被 XSS 从 Cookie/localStorage 读取。
// 页面刷新后由服务端 HttpOnly refresh cookie 换发新的 access token。
const accessToken = ref<string | undefined>(undefined)

export function getToken(): string | undefined {
  if (accessToken.value) return accessToken.value
  // 兼容旧版本遗留的 access cookie，读取后立即清理。
  const legacy = Cookies.get(TokenKey)
  if (legacy) {
    accessToken.value = legacy
    Cookies.remove(TokenKey)
  }
  return accessToken.value
}

export function setToken(token: string, _expiresIn?: number): void {
  accessToken.value = token
  Cookies.remove(TokenKey)
}

export function removeToken(): void {
  accessToken.value = undefined
  Cookies.remove(TokenKey)
}

export function setAuthTokens(access: string, _refresh?: string, _expiresIn?: number, _refreshExpiresIn?: number): void {
  setToken(access)
}

export function clearAuthTokens(): void {
  removeToken()
  // 清理旧版本由 JS 写入的 refresh/password cookie；新版本 refresh 由服务端 HttpOnly 管理。
  Cookies.remove(LegacyRefreshTokenKey)
  Cookies.remove('password')
}
