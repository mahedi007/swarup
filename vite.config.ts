import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // During `npm run dev`, forward API calls to `wrangler pages dev` (see README)
    proxy: { '/api': 'http://127.0.0.1:8788' },
  },
})
