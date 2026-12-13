<template>
  <header class="header">
    <div class="header__inner">
      <button
        class="header__brand"
        @click="$router.push({ name: 'home' })">
        <img
          class="header__logo"
          src="/icon.svg"
          alt=""
        />
        MemoryBoost
      </button>
      <template v-if="user">
        <nav class="header__nav">
          <button
            v-for="link in NAV_LINKS"
            :key="link.name"
            :class="`header__link${activePage === link.name ? ' header__link--active' : ''}`"
            @click="$router.push({ name: link.name })">
            <component
              :is="link.icon"
              class="header__icon"
              :size="ICON_SIZE.NAVIGATION"
            />
            {{ link.text }}
          </button>
        </nav>
        <button
          class="header__settings"
          aria-label="Настройки"
          @click="$router.push({ name: 'settings' })">
          <Settings class="header__icon"
          />
        </button>
        <button
          class="header__avatar"
          aria-label="Профиль"
          @click="$router.push({ name: 'statistics' })">
          {{ user.name[0] }}
        </button>
      </template>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { ChartNoAxesColumn, House, LayoutGrid, Settings, Trophy } from 'lucide-vue-next';

import { ICON_SIZE, useSession } from '@/shared';

const NAV_LINKS = [
  { name: 'home', text: 'Главная', icon: House },
  { name: 'games', text: 'Игры', icon: LayoutGrid },
  { name: 'statistics', text: 'Статистика', icon: ChartNoAxesColumn },
  { name: 'achievements', text: 'Достижения', icon: Trophy },
];

const route = useRoute();
const { user } = useSession();

const activePage = computed(() => (route.name === 'game' ? 'games' : route.name));
</script>

<style scoped lang="scss">
.header {
  border-bottom: 1px solid var(--line);

  background: var(--panel);

  &__inner,
  &__brand,
  &__link,
  &__nav,
  &__settings {
    display: flex;

    align-items: center;
    gap: 10px;
  }

  &__inner {
    max-width: 1180px;

    margin: auto;
    padding: 18px 24px;
  }

  .header__brand {
    font-size: 23px;
    font-weight: 850;
    letter-spacing: -1px;
  }

  &__logo {
    width: 42px;
  }

  &__nav {
    gap: 4px;

    margin: auto;
  }

  .header__link {
    padding: 0 15px;

    font-size: 16px;
    font-weight: 700;

    border-radius: 14px;

    &--active,
    &:hover {
      color: var(--accent);

      background: var(--soft);
    }
  }

  &__settings {
    width: 44px;

    justify-content: center;
  }

  .header__avatar {
    width: 44px;

    font-weight: 800;
    color: #4b397c;

    border-radius: 50%;

    background: #e4dcff;
  }
}

@media (max-width: 1000px) {
  .header {
    &__inner {
      flex-wrap: wrap;
    }

    &__nav {
      width: 100%;

      order: 3;
      justify-content: center;
    }

    &__settings {
      margin-left: auto;
    }
  }
}

@media (max-width: 730px) {
  .header {
    &__inner {
      padding: 10px 14px;
    }

    .header__brand {
      font-size: 19px;
    }

    .header__link {
      flex: 1;
      flex-direction: column;
      gap: 3px;

      padding: 6px 3px;

      font-size: 12px;
    }

    .header__avatar {
      width: 38px;
      min-height: 38px;
    }
  }
}
</style>
