const sensitiveKeys = new Set([
  'password',
  'oldpassword',
  'newpassword',
  'confirmpassword',
  'token',
  'accesstoken',
  'refreshtoken'
])

export function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitive(item))
  }
  if (!value || typeof value !== 'object') {
    return value
  }
  const output: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    output[key] = sensitiveKeys.has(key.toLowerCase()) ? '***' : redactSensitive(item)
  }
  return output
}

export function redactBody(data: unknown): string {
  if (typeof data === 'string') {
    return data.replace(
      /(password|oldPassword|newPassword|confirmPassword|token|accessToken|refreshToken)=([^&]*)/gi,
      '$1=***'
    )
  }
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    return '[form]'
  }
  try {
    return JSON.stringify(redactSensitive(data))
  } catch {
    return ''
  }
}
