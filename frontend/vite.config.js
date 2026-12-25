import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// /api requests are forwarded to CodeIgniter, so no CORS setup is needed in development
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
