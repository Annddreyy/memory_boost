import { createApp } from 'vue';

import '@fontsource-variable/manrope/index.css';

import { router } from '@/router';
import { MOCKS_ENABLED } from '@/shared';

import App from './App.vue';

async function start() {
  if (MOCKS_ENABLED) {
    const { worker } = await import('@/mocks');
    await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
  } else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    await navigator.serviceWorker.register('/sw.js');
  }
  createApp(App).use(router).mount('#app');
}
start().catch(
  () =>
    (document.querySelector('#app')!.textContent =
      'Не удалось запустить приложение. Используйте HTTPS или localhost и обновите страницу.'),
);
