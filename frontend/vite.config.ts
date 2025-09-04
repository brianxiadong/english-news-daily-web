import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://english-news-daily-web-git-main-brianxiadongs-projects.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
