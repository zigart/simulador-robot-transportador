import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: funciona en /docs, en la raíz de Pages y en local.
  base: './',
  test: {
    environment: 'node',
  },
})
