import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET } = loadEnv(mode, process.cwd(), 'API_PROXY_TARGET')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: { '/api': API_PROXY_TARGET?.trim() || 'http://127.0.0.1:3000' },
    },
  }
})

