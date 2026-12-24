import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800,
    // three is split into its own chunk, so the page paints before it loads
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] },
      },
    },
  },
});
