
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    proxy: {
      '/api': {
        target: 'https://fullstack-production-58fc9774.up.railway.app',
        changeOrigin: true,
      }
    }
  },

  preview: {
    allowedHosts: ['the-front-production.up.railway.app']
  }
})
