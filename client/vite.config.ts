import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Project Pages serve from /<repo>/ — set base for production builds.
  base: process.env.GITHUB_ACTIONS ? '/Bobba_website/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    allowedHosts: true,
  },
})
