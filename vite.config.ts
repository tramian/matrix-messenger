
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '', '');

  return {
    base: '/', 
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      cssCodeSplit: false, // Ensure single CSS file
      rollupOptions: {
        output: {
          // Force specific filenames for main entry points
          entryFileNames: 'assets/app.js',
          chunkFileNames: 'assets/[name].js', // Dynamic chunks if any
          assetFileNames: (assetInfo) => {
            if (assetInfo.name && assetInfo.name.endsWith('.css')) {
              return 'assets/style.css';
            }
            return 'assets/[name][extname]';
          },
        }
      }
    }
  }
})
