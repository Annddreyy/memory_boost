import vue from '@vitejs/plugin-vue';

import { fileURLToPath } from 'node:url';

const API_PROXY = { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false } };

export default {
  plugins: [vue()],
  envDir: false,
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { proxy: API_PROXY },
  preview: { proxy: API_PROXY },
};
