<template>
  <div :class="`app${user?.dark ? ' app--dark' : ''}`">
    <AppHeader
    />
    <main class="app__main">
      <div
        v-if="busy"
        class="app__status"
        role="status">
        Загрузка…
      </div>
      <div
        v-if="error"
        class="app__status"
        role="alert">
        {{ error }}
        <button
          v-if="user === undefined"
          class="app__button"
          @click="retry()">
          Повторить
        </button>
      </div>
      <RouterView
        v-if="user || $route.meta.guest"
        :key="$route.path"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { AppHeader } from '@/components/layout';
import { useSession } from '@/shared';

const { user, busy, error } = useSession();

function retry() {
  location.reload();
}
</script>

<style scoped lang="scss">
.app {
  --bg: #faf9f5;
  --panel: white;
  --ink: #262536;
  --muted: #676574;
  --line: #eae7e1;
  --accent: #bb421c;
  --soft: #ffede2;

  min-height: 100vh;

  font:
    550 17px/1.5 'Manrope Variable',
    sans-serif;
  color: var(--ink);

  background: var(--bg);

  &--dark {
    --bg: #201f2a;
    --panel: #302f3d;
    --ink: #fff;
    --muted: #cdc9d6;
    --line: #494656;
    --accent: #ffac89;
    --soft: #54352e;

    color-scheme: dark;
  }

  :deep(*) {
    box-sizing: border-box;
  }

  :deep(button),
  :deep(input) {
    font: inherit;
    color: inherit;
  }

  :deep(button) {
    min-height: 44px;

    padding: 0;

    border: 0;

    background: none;

    cursor: pointer;

    &:hover {
      filter: brightness(0.94);
    }

    &:disabled {
      cursor: default;
    }
  }

  :deep(.app__button) {
    display: inline-flex;

    align-items: center;
    justify-content: center;
    gap: 10px;

    padding: 15px 23px;

    font-weight: 800;
    color: white;

    border-radius: 15px;

    background: #282637;
  }

  &__main {
    max-width: 1180px;

    margin: auto;
    padding: 35px 24px 70px;
  }

  &__status {
    padding: 10px;

    color: var(--accent);
  }
}

@media (max-width: 730px) {
  .app__main {
    padding: 20px 15px 50px;
  }
}
</style>
