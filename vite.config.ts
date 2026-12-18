import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/SIH_2026_project_Sahaay/',
  plugins: [react(), tailwindcss()],
})
