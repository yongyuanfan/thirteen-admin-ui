import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'
const RefreshTokenKey = 'Admin-Refresh-Token'

function cookieOptions(expiresInSeconds?: number) {
  if (expiresInSeconds == null || expiresInSeconds <= 0) {
    return undefined
  }
  return { expires: new Date(Date.now() + expiresInSeconds * 1000) }
}

export function getToken(): string | undefined {
  return Cookies.get(TokenKey)
}

export function setToken(token: string, expiresIn?: number): string | undefined {
  return Cookies.set(TokenKey, token, cookieOptions(expiresIn))
}

export function removeToken(): void {
  Cookies.remove(TokenKey)
}

export function getRefreshToken(): string | undefined {
  return Cookies.get(RefreshTokenKey)
}

export function setRefreshToken(token: string, expiresIn?: number): string | undefined {
  return Cookies.set(RefreshTokenKey, token, cookieOptions(expiresIn))
}

export function removeRefreshToken(): void {
  Cookies.remove(RefreshTokenKey)
}

export function setAuthTokens(access: string, refresh: string, expiresIn?: number, refreshExpiresIn?: number): void {
  setToken(access, expiresIn)
  setRefreshToken(refresh, refreshExpiresIn)
}

export function clearAuthTokens(): void {
  removeToken()
  removeRefreshToken()
}
