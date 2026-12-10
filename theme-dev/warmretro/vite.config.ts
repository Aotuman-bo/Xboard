import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue(), cssInjectedByJsPlugin()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  build: {
    outDir: '../../theme/WarmRetro/assets',
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 100000,
    rollupOptions: {
      input: 'src/main.ts',
      output: {
        entryFileNames: 'umi.js',
        inlineDynamicImports: true
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:7001', changeOrigin: true }
    }
  }
})