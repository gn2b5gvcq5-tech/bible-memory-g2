import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: true,
    port: 5175,
    proxy: {
      '/api/openai': {
        target: 'https://api.openai.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/openai/, ''),
      },
    },
  },
})
