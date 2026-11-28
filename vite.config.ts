import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import createVitePlugins from './vite/plugins'

// 本地开发代理到 thirteen-admin（默认 config/settings.local.yml → :8080）
const thirteenAdminUrl = 'http://localhost:8080'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const { VITE_APP_ENV, VITE_APP_BASE } = env
  return {
    esbuild: command === 'build' ? { drop: ['console', 'debugger'] } : undefined,
    // 部署路径：根路径用 '/'；若挂在子路径如 /admin/，则设置 base 为 '/admin/'
    base: VITE_APP_BASE || '/',
    plugins: createVitePlugins(env, command === 'build'),
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // 设置路径
        '~': path.resolve(__dirname, './'),
        // 设置别名
        '@': path.resolve(__dirname, './src')
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    // 打包配置
    build: {
      // https://vite.dev/config/build-options.html
      sourcemap: command === 'build' ? false : 'inline',
      outDir: 'dist',
      assetsDir: 'assets',
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: 'static/[ext]/[name]-[hash].[ext]',
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return
            if (id.includes('element-plus')) return 'element-plus'
            if (id.includes('echarts') || id.includes('zrender')) return 'echarts'
            if (id.includes('@vueup/vue-quill') || id.includes('/quill/')) return 'quill'
            if (id.includes('/vue/') || id.includes('vue-router') || id.includes('pinia')) return 'vue'
            return 'vendor'
          }
        }
      }
    },
    // vite 相关配置
    server: {
      port: 9527,
      host: true,
      open: true,
      proxy: {
        // VITE_APP_BASE_API=/dev-api → thirteen-admin 根路径（/login、/system/* 等）
        '/dev-api': {
          target: thirteenAdminUrl,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/dev-api/, '')
        },
        // 头像/上传文件（后端 Static /profile）
        '/profile': {
          target: thirteenAdminUrl,
          changeOrigin: true
        }
      }
    },
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule: any) => {
                if (atRule.name === 'charset') {
                  atRule.remove()
                }
              }
            }
          }
        ]
      }
    }
  }
})

