# thirteen（十三）管理系统前端

Vue 3 + TypeScript + Element Plus + Vite，配套后端 [thirteen-admin](../thirteen-admin)。

## 开发

```bash
pnpm install
pnpm dev
```

开发端口见 `vite.config.ts`，`/dev-api` 代理到 `http://localhost:8080`，`/profile` 代理上传文件。

## 质量检查

```bash
pnpm type-check   # vue-tsc --noEmit
pnpm build:prod
pnpm build:stage
```

## 生产构建与部署

- 必须通过 HTTPS 访问；refresh token 使用服务端 `HttpOnly; Secure; SameSite=Strict` Cookie，access token 只保存在内存中。
- 默认 API 前缀 `/prod-api`，生产网关需要去掉该前缀转发到后端 8080；`/profile/` 也需要代理。
- 子路径部署时设置 `VITE_APP_BASE=/admin/`（见 `.env.production`）。
- 参考 `deploy/nginx.conf`（SPA fallback、API 反代、gzip、CSP/安全头）。
- 首次登录强制修改初始密码；管理员创建用户时必须设置符合策略的初始密码（8-32 位，至少三类字符）。

## 安全说明

- 锁屏是前端隐私遮罩，不是服务端安全边界；真正敏感操作仍由后端权限校验。
- 富文本公告在服务端和前端各做一次白名单清洗。

## 目录

- `src/api`：接口封装
- `src/views`：页面
- `src/components`：通用组件
- `src/store`：Pinia 状态
- `src/router` + `src/permission.ts`：路由与守卫
- `src/utils/sanitize.ts`：富文本白名单清洗
