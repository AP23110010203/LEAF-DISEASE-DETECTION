import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/upload': 'http://localhost:5000',
      '/api': 'http://localhost:5000'
    }
  },
  plugins: [react()]
})
