import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset URLs so the built app works under a subpath as well as
  // a domain root (matches the BASE_URL-aware paths in App.jsx/index.html).
  base: './',
  plugins: [react()],
})
