<template>
  <div class="login" :class="{ 'login--dark': isLoginDark }">
    <button
      type="button"
      class="login-theme-toggle"
      :title="isLoginDark ? '切换亮色模式' : '切换暗色模式'"
      @click="toggleLoginTheme"
    >
      <Icon :name="isLoginDark ? 'sunny' : 'moon'" class="login-theme-toggle__icon" />
    </button>

    <div class="login-atmosphere" aria-hidden="true">
      <div class="login-grid"></div>
    </div>

    <div class="login-shell">
      <section class="login-brand">
        <div class="login-brand__mark">
          <img :src="logo" alt="Thirteen" class="login-logo" />
        </div>
        <h1 class="login-brand__name">{{ title }}</h1>
        <p class="login-brand__tagline">企业级管理中枢 · 安全 · 高效 · 可信赖</p>
        <div class="login-brand__rule" aria-hidden="true"></div>
      </section>

      <section class="login-panel">
        <header class="login-panel__header">
          <h2 class="login-panel__title">登录系统</h2>
          <p class="login-panel__desc">请使用您的账号继续访问控制台</p>
        </header>

        <el-form
          ref="loginRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          @submit.prevent
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              type="text"
              size="large"
              auto-complete="off"
              placeholder="账号"
            >
              <template #prefix>
                <Icon name="user" class="el-input__icon input-icon" />
              </template>
            </el-input>
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              size="large"
              auto-complete="off"
              placeholder="密码"
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <Icon name="password" class="el-input__icon input-icon" />
              </template>
            </el-input>
          </el-form-item>

          <el-form-item v-if="captchaEnabled" prop="code" class="login-form__captcha">
            <el-input
              v-model="loginForm.code"
              size="large"
              auto-complete="off"
              placeholder="验证码"
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <Icon name="validCode" class="el-input__icon input-icon" />
              </template>
            </el-input>
            <button type="button" class="login-code" title="点击刷新验证码" @click="getCode">
              <img :src="codeUrl" alt="验证码" class="login-code-img" />
            </button>
          </el-form-item>

          <div class="login-form__meta">
            <el-checkbox v-model="loginForm.rememberMe">记住密码</el-checkbox>
            <router-link v-if="register" class="login-link" to="/register">立即注册</router-link>
          </div>

          <el-form-item class="login-form__action">
            <el-button
              :loading="loading"
              size="large"
              type="primary"
              class="login-submit"
              @click.prevent="handleLogin"
            >
              <span v-if="!loading">登 录</span>
              <span v-else>登 录 中...</span>
            </el-button>
          </el-form-item>
        </el-form>
      </section>
    </div>

    <footer class="login-footer">
      <span>{{ footerContent }}</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { getCodeImg } from "@/api/login"
import Cookies from "js-cookie"
import { encrypt, decrypt } from "@/utils/jsencrypt"
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
import defaultSettings from '@/settings'
import type { LoginForm } from '@/types/api/login'
import logo from '@/assets/logo/logo.png'

const LOGIN_THEME_KEY = 'login-theme'

const title = import.meta.env.VITE_APP_TITLE
const footerContent = defaultSettings.footerContent
const userStore = useUserStore()
const settingsStore = useSettingsStore()
const route = useRoute()
const router = useRouter()
const { proxy } = getCurrentInstance()

/** 登录页主题：默认亮色，独立记忆用户选择 */
const isLoginDark = ref(localStorage.getItem(LOGIN_THEME_KEY) === 'dark')

function applyLoginTheme(dark: boolean): void {
  isLoginDark.value = dark
  localStorage.setItem(LOGIN_THEME_KEY, dark ? 'dark' : 'light')
  if (settingsStore.isDark !== dark) {
    settingsStore.toggleTheme()
  }
}

function toggleLoginTheme(): void {
  applyLoginTheme(!isLoginDark.value)
}

applyLoginTheme(isLoginDark.value)

const loginForm = ref<LoginForm>({
  username: "admin",
  password: "admin123",
  rememberMe: false,
  code: "",
  uuid: ""
})

const loginRules = {
  username: [{ required: true, trigger: "blur", message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
  code: [{ required: true, trigger: "change", message: "请输入验证码" }]
}

const codeUrl = ref("")
const loading = ref(false)
const captchaEnabled = ref(true)
const register = ref(false)
const redirect = ref<string | undefined>(undefined)

watch(route, (newRoute: any) => {
  redirect.value = (newRoute.query && newRoute.query.redirect) as string | undefined
}, { immediate: true })

function handleLogin(): void {
  proxy.$refs.loginRef.validate((valid: boolean) => {
    if (valid) {
      loading.value = true
      if (loginForm.value.rememberMe) {
        Cookies.set("username", loginForm.value.username, { expires: 30 })
        Cookies.set("password", encrypt(loginForm.value.password), { expires: 30 })
        Cookies.set("rememberMe", loginForm.value.rememberMe, { expires: 30 })
      } else {
        Cookies.remove("username")
        Cookies.remove("password")
        Cookies.remove("rememberMe")
      }
      userStore.login(loginForm.value).then(() => {
        const query = route.query
        const otherQueryParams = Object.keys(query).reduce((acc: Record<string, any>, cur) => {
          if (cur !== "redirect") {
            acc[cur] = query[cur]
          }
          return acc
        }, {})
        router.push({ path: redirect.value || "/", query: otherQueryParams })
      }).catch(() => {
        loading.value = false
        if (captchaEnabled.value) {
          getCode()
        }
      })
    }
  })
}

function getCode(): void {
  getCodeImg().then(res => {
    captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled
    if (captchaEnabled.value) {
      codeUrl.value = "data:image/gif;base64," + res.img
      loginForm.value.uuid = res.uuid
    }
  })
}

function getCookie(): void {
  const username = Cookies.get("username")
  const password = Cookies.get("password")
  const rememberMe = Cookies.get("rememberMe")
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password: password === undefined ? loginForm.value.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
  }
}

getCode()
getCookie()
</script>

<style lang="scss" scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600&display=swap');

.login {
  /* 默认亮色 */
  --login-bg: #eef3f8;
  --login-ink: #15202b;
  --login-muted: rgba(21, 32, 43, 0.58);
  --login-accent: #0fad9a;
  --login-accent-deep: #0a8f7f;
  --login-panel: rgba(255, 255, 255, 0.88);
  --login-line: rgba(21, 32, 43, 0.1);
  --login-field: rgba(21, 32, 43, 0.035);
  --login-brand: #0d1721;
  --login-footer: rgba(21, 32, 43, 0.38);
  --login-placeholder: rgba(21, 32, 43, 0.35);
  --login-icon: rgba(21, 32, 43, 0.42);
  --login-grid-line: rgba(21, 32, 43, 0.06);
  --login-atmosphere:
    radial-gradient(ellipse 80% 55% at 18% 35%, rgba(15, 173, 154, 0.14), transparent 58%),
    radial-gradient(ellipse 55% 45% at 78% 70%, rgba(70, 120, 170, 0.12), transparent 60%),
    linear-gradient(160deg, #f5f8fc 0%, #e8eef6 48%, #eef4f9 100%);
  --login-toggle-bg: rgba(255, 255, 255, 0.75);
  --login-toggle-border: rgba(21, 32, 43, 0.12);
  --login-toggle-color: rgba(21, 32, 43, 0.72);
  --login-logo-shadow: 0 14px 36px rgba(21, 32, 43, 0.12);
  --login-field-hover: rgba(21, 32, 43, 0.05);
  --login-code-bg: rgba(21, 32, 43, 0.04);

  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  overflow: hidden;
  color: var(--login-ink);
  background: var(--login-bg);
  font-family: 'Source Sans 3', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  transition: color 0.25s ease, background-color 0.25s ease;
}

.login--dark {
  --login-bg: #070b12;
  --login-ink: #e8eef7;
  --login-muted: rgba(232, 238, 247, 0.58);
  --login-accent: #14c9b1;
  --login-accent-deep: #0a9f8c;
  --login-panel: rgba(12, 18, 28, 0.72);
  --login-line: rgba(232, 238, 247, 0.12);
  --login-field: rgba(255, 255, 255, 0.04);
  --login-brand: #fff;
  --login-footer: rgba(232, 238, 247, 0.35);
  --login-placeholder: rgba(232, 238, 247, 0.35);
  --login-icon: rgba(232, 238, 247, 0.45);
  --login-grid-line: rgba(232, 238, 247, 0.045);
  --login-atmosphere:
    radial-gradient(ellipse 80% 55% at 18% 35%, rgba(20, 201, 177, 0.16), transparent 58%),
    radial-gradient(ellipse 55% 45% at 78% 70%, rgba(36, 84, 122, 0.28), transparent 60%),
    linear-gradient(160deg, #05080e 0%, #0b1420 48%, #071018 100%);
  --login-toggle-bg: rgba(12, 18, 28, 0.72);
  --login-toggle-border: rgba(232, 238, 247, 0.14);
  --login-toggle-color: rgba(232, 238, 247, 0.82);
  --login-logo-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
  --login-field-hover: rgba(255, 255, 255, 0.06);
  --login-code-bg: rgba(255, 255, 255, 0.08);
}

.login-theme-toggle {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--login-toggle-border);
  border-radius: 2px;
  background: var(--login-toggle-bg);
  color: var(--login-toggle-color);
  cursor: pointer;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;

  &:hover {
    border-color: var(--login-accent);
    color: var(--login-accent);
  }
}

.login-theme-toggle__icon {
  width: 18px;
  height: 18px;
}

.login-atmosphere {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: var(--login-atmosphere);
  transition: background 0.25s ease;
}

.login-grid {
  position: absolute;
  inset: -20%;
  background-image:
    linear-gradient(var(--login-grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--login-grid-line) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(ellipse 70% 60% at 40% 40%, #000 20%, transparent 75%);
  animation: grid-drift 28s linear infinite;
}

.login-shell {
  position: relative;
  z-index: 1;
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 440px);
  align-items: center;
  gap: clamp(32px, 6vw, 96px);
  width: min(1120px, calc(100% - 64px));
  margin: 0 auto;
  padding: 72px 0 88px;
}

.login-brand {
  animation: brand-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.login-brand__mark {
  width: 88px;
  height: 88px;
  margin-bottom: 28px;
}

.login-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 18px;
  box-shadow: var(--login-logo-shadow);
}

.login-brand__name {
  margin: 0;
  font-family: Outfit, 'Source Sans 3', sans-serif;
  font-size: clamp(40px, 5.4vw, 64px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: var(--login-brand);
}

.login-brand__tagline {
  margin: 18px 0 0;
  font-size: 16px;
  line-height: 1.6;
  color: var(--login-muted);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.login-brand__rule {
  width: 72px;
  height: 2px;
  margin-top: 28px;
  background: linear-gradient(90deg, var(--login-accent), transparent);
  transform-origin: left center;
  animation: rule-grow 1.1s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.login-panel {
  position: relative;
  padding: 36px 36px 28px;
  background: var(--login-panel);
  border: 1px solid var(--login-line);
  border-radius: 4px;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  animation: panel-enter 0.85s 0.12s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.login-panel::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 2px;
  background: linear-gradient(180deg, var(--login-accent), transparent 78%);
}

.login-panel__header {
  margin-bottom: 28px;
}

.login-panel__title {
  margin: 0;
  font-family: Outfit, 'Source Sans 3', sans-serif;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--login-brand);
}

.login-panel__desc {
  margin: 8px 0 0;
  font-size: 14px;
  color: var(--login-muted);
}

.login-form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-input__wrapper) {
    min-height: 46px;
    padding: 0 14px;
    background: var(--login-field);
    border-radius: 2px;
    box-shadow: 0 0 0 1px var(--login-line) inset;
    transition: box-shadow 0.25s ease, background 0.25s ease;
  }

  :deep(.el-input__wrapper:hover),
  :deep(.el-input__wrapper.is-focus) {
    background: var(--login-field-hover);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--login-accent) 55%, transparent) inset;
  }

  :deep(.el-input__inner) {
    color: var(--login-ink);
    font-size: 15px;
  }

  :deep(.el-input__inner::placeholder) {
    color: var(--login-placeholder);
  }

  :deep(.el-input__prefix),
  :deep(.el-input__suffix) {
    color: var(--login-icon);
  }

  :deep(.el-checkbox__label) {
    color: var(--login-muted);
    font-size: 13px;
  }

  :deep(.el-checkbox__inner) {
    background: transparent;
    border-color: var(--login-icon);
  }

  :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
    background: var(--login-accent);
    border-color: var(--login-accent);
  }
}

.input-icon {
  width: 14px;
  height: 16px;
}

.login-form__captcha {
  :deep(.el-form-item__content) {
    display: flex;
    gap: 12px;
    align-items: stretch;
  }

  :deep(.el-input) {
    flex: 1;
  }
}

.login-code {
  flex: 0 0 118px;
  height: 46px;
  padding: 3px;
  border: 1px solid var(--login-line);
  border-radius: 2px;
  background: var(--login-code-bg);
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.25s ease, background 0.25s ease;

  &:hover {
    border-color: color-mix(in srgb, var(--login-accent) 55%, transparent);
    background: color-mix(in srgb, var(--login-accent) 8%, transparent);
  }
}

.login-code-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 1px;
}

.login--dark .login-code-img {
  filter: contrast(1.05) brightness(0.92);
}

.login-form__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 2px 0 22px;
}

.login-link {
  font-size: 13px;
  color: var(--login-accent);
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: #3de0c9;
  }
}

.login-form__action {
  margin-bottom: 0 !important;
}

.login-submit {
  width: 100%;
  height: 46px;
  margin: 0;
  border: none;
  border-radius: 2px;
  font-family: Outfit, 'Source Sans 3', sans-serif;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.18em;
  background: linear-gradient(135deg, var(--login-accent) 0%, var(--login-accent-deep) 100%);
  transition: transform 0.2s ease, filter 0.2s ease;

  &:hover,
  &:focus {
    filter: brightness(1.06);
  }

  &:active {
    transform: translateY(1px);
  }
}

.login-footer {
  position: relative;
  z-index: 1;
  padding: 0 24px 22px;
  text-align: center;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--login-footer);
}

@keyframes grid-drift {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(56px, 56px, 0); }
}

@keyframes brand-rise {
  from {
    opacity: 0;
    transform: translate3d(0, 22px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes panel-enter {
  from {
    opacity: 0;
    transform: translate3d(28px, 0, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes rule-grow {
  from { transform: scaleX(0); opacity: 0; }
  to { transform: scaleX(1); opacity: 1; }
}

@media (max-width: 900px) {
  .login-shell {
    grid-template-columns: 1fr;
    width: min(440px, calc(100% - 40px));
    gap: 36px;
    padding: 48px 0 72px;
    align-content: center;
  }

  .login-brand {
    text-align: center;
  }

  .login-brand__mark {
    width: 72px;
    height: 72px;
    margin: 0 auto 20px;
  }

  .login-brand__name {
    font-size: clamp(34px, 9vw, 44px);
  }

  .login-brand__tagline {
    margin-left: auto;
    margin-right: auto;
  }

  .login-brand__rule {
    margin-left: auto;
    margin-right: auto;
  }

  .login-panel {
    padding: 28px 22px 22px;
  }

  @keyframes panel-enter {
    from {
      opacity: 0;
      transform: translate3d(0, 18px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-grid,
  .login-brand,
  .login-panel,
  .login-brand__rule {
    animation: none !important;
  }
}
</style>
