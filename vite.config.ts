import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';

export default defineConfig({
  plugins: [
    react(),
    // Older phones/tablets (old Safari on iPhone/iPad, old Android Chrome) get a transpiled build with polyfills.
    legacy({ targets: ['defaults', 'iOS >= 12', 'Safari >= 12', 'Android >= 6', 'Chrome >= 61', 'not IE 11'] }),
  ],
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          chess: ['chess.js'],
        },
      },
    },
  },
});
