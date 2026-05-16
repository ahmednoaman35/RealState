import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3900,
    proxy: {
      '/api': {
        // Matches launchSettings.json applicationUrl (HTTPS profile).
        target: 'https://localhost:57900',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
