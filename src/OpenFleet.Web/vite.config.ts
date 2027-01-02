import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  const { DEV_PROXY_TARGET } = loadEnv(mode, __dirname, 'DEV_PROXY_')
  const proxyOptions = {
    target: DEV_PROXY_TARGET || process.env.VITE_API_BASE_URL || 'http://localhost:8080',
    changeOrigin: true,
    secure: false,
  }

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': { ...proxyOptions },
        '/hubs': { ...proxyOptions, ws: true },
        '/health': { ...proxyOptions },
      },
    },
  }
})
