import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      // Allows Google's auth popup to close itself after sign-in
      // without triggering the Cross-Origin-Opener-Policy warning.
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },
})
