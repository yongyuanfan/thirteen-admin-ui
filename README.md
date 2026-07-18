# thirteen（十三）

十三管理系统前端，基于 Vue 3 + TypeScript + Element Plus + Vite，配套后端 [thirteen-admin](../thirteen-admin)。

## 开发

```bash
pnpm install
pnpm dev
```

默认开发端口见 `vite.config.ts`，API 通过 `/dev-api` 代理到 `http://localhost:8080`。

## 构建

```bash
pnpm build:prod
pnpm build:stage
```
