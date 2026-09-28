import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  test: {
    environment: 'jsdom',  // Simula el navegador (localStorage, WebSocket, etc.)
    globals: true,         // Permite usar describe/it/expect sin importarlos
    include: ['src/Test/**/*.test.js', 'src/Test/**/*.test.jsx'],
    setupFiles: ['./src/Test/setup.js'],
  },
})
