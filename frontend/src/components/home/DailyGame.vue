<template>
  <section class="hero">
    <img
      class="hero__art"
      :src="runner"
      alt=""
    />
    <div class="hero__label">
      <Flame
        class="hero__icon"
        :size="ICON_SIZE.COMPACT"
        fill="#ff7146"
      />
      Тренировка дня
    </div>
    <h2 class="hero__title">{{ recommended.title }}</h2>
    <p class="hero__text">{{ recommended.category }} · Уровень {{ recommended.level }}</p>
    <button
      class="app__button"
      @click="$router.push(gameRoute(recommended.id))">
      <Play
        class="hero__icon"
        fill="currentColor"
        :size="ICON_SIZE.COMPACT"
      />
      Начать тренировку
    </button>
  </section>
</template>

<script setup lang="ts">
import { Flame, Play } from 'lucide-vue-next';

import { runner } from '@/assets/images';
import type { Game } from '@/shared';
import { gameRoute, ICON_SIZE } from '@/shared';

defineProps<{ recommended: Game }>();
</script>

<style scoped lang="scss">
.hero {
  position: relative;

  padding: 32px;

  color: #282637;

  border-radius: 25px;

  background: #ffdfbd;

  overflow: hidden;
  isolation: isolate;

  &__art {
    position: absolute;
    right: 0;
    bottom: 0;

    width: 48%;
    height: 100%;

    object-fit: contain;
    z-index: -1;
  }

  &__label {
    display: inline-flex;

    align-items: center;
    gap: 7px;

    padding: 6px 13px;

    font-size: 15px;
    font-weight: 800;

    border-radius: 30px;

    background: #fff5e6;
  }

  &__title {
    margin: 16px 0 0;

    font-size: clamp(26px, 2.65vw, 36px);
    letter-spacing: -1px;
  }

  &__text {
    margin: 3px 0 24px;
  }
}

@media (max-width: 730px) {
  .hero {
    padding: 20px;

    &__art {
      top: 0;
      bottom: auto;

      width: 37%;
      height: auto;
    }

    &__title {
      max-width: 65%;

      line-height: 1.1;
    }

    .app__button {
      width: 100%;
    }
  }
}
</style>
