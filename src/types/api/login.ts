import type { AjaxResult } from './common'
import type { SysUser } from './system/user'

// 登录 / 刷新响应
export interface LoginInfoResult extends AjaxResult {
  /** access 令牌 */
  token: string
  /** refresh 令牌（新版本仅通过 HttpOnly Cookie 下发，响应体不再返回） */
  refreshToken?: string
  /** access 有效秒数 */
  expiresIn?: number
  /** refresh 剩余有效秒数 */
  refreshExpiresIn?: number
}

/** 用户信息响应 */
export interface UserInfoResult extends AjaxResult {
  /** 用户信息 */
  user: SysUser
  /** 角色数据 */
  roles: string[]
  /** 权限数据 */
  permissions: string[]
  /** 初始密码是否提醒修改 */
  isDefaultModifyPwd?: boolean
  /** 密码是否过期 */
  isPasswordExpired?: boolean
  /** 密码字符策略 `0`–`4`（前端校验用） */
  pwdChrtype?: string
}

/** 验证码响应 */
export interface CaptchaInfoResult extends AjaxResult {
  /** 验证码缓存key */
  uuid: string;
  /** 验证码图片Base64 */
  img: string;
  /** 验证码开关 */
  captchaEnabled: boolean
}

/** 注册提交信息 */
export interface RegisterForm {
  username: string
  password: string
  confirmPassword: string
  code: string
  uuid: string
}

/** 登录提交信息 */
export interface LoginForm {
  username: string
  password: string
  rememberMe?: boolean | string
  code: string
  uuid: string
}
