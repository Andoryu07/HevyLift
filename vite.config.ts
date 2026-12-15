import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json' with { type: 'json' }

// BASE_PATH is set by the GitHub Pages workflow ("/HevyLift/").
// The Android build and local dev use relative paths.
const base = process.env.BASE_PATH ?? './'

export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [react()],
})
