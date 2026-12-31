import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base نسبي ليعمل على أي مسار (GitHub Pages أو غيره)
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
})
