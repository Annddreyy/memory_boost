<template>
  <button
    class="card"
    @click="$router.push(gameRoute(game.id))">
    <span :class="`card_cover card_cover--${game.id}`">
      <span class="card__tag">{{ game.category }}</span>
      <img
        class="card__art"
        :src="GAME_IMAGES[game.id]"
        alt=""
      />
    </span>
    <span class="card__body">
      <strong class="card__title">
        {{ game.title }}
        <ArrowUpRight class="card__arrow"
        />
      </strong>
      <span class="card__level">
        <ChartNoAxesColumn
          class="card__bars"
          :size="ICON_SIZE.COMPACT"
        />
        Уровень {{ game.level }}
      </span>
      <span
        v-if="!preview"
        class="card__desc">
        {{ game.description }}
      </span>
    </span>
  </button>
</template>

<script setup lang="ts">
import { ArrowUpRight, ChartNoAxesColumn } from 'lucide-vue-next';

import {
  arrows,
  code,
  logicQuest,
  mathChain,
  memoryCards,
  missing,
  order,
  series,
  week,
} from '@/assets/images';
import type { Game } from '@/shared';
import { GAME_ID, gameRoute, ICON_SIZE } from '@/shared';

const GAME_IMAGES: Record<number, string> = {
  [GAME_ID.MEMORY]: memoryCards,
  [GAME_ID.MATH]: mathChain,
  [GAME_ID.LOGIC]: logicQuest,
  [GAME_ID.MISSING]: missing,
  [GAME_ID.CODE]: code,
  [GAME_ID.SERIES]: series,
  [GAME_ID.ORDER]: order,
  [GAME_ID.ARROWS]: arrows,
  [GAME_ID.WEEK]: week,
};

defineProps<{ game: Game; preview?: boolean }>();
</script>

<style scoped lang="scss">
.card.card {
  border: 1px solid var(--line);
  border-radius: 25px;

  background: var(--panel);

  overflow: hidden;
}

.card {
  display: grid;

  grid-template-rows: auto 1fr;

  text-align: left;

  transition: transform 0.2s;

  &:hover {
    transform: translateY(-4px);
  }

  &_cover {
    position: relative;

    display: grid;
    height: 164px;

    place-items: center;

    &--0,
    &--3,
    &--6 {
      background: #e3dafa;
    }

    &--1,
    &--4,
    &--7 {
      background: #cbefdf;
    }

    &--2,
    &--5,
    &--8 {
      background: #ffecb1;
    }
  }

  &__tag {
    position: absolute;
    top: 14px;
    left: 16px;

    padding: 4px 12px;

    font-size: 14px;
    font-weight: 750;
    color: #302637;

    border-radius: 24px;

    background: #ffffffdb;
  }

  &__art {
    height: 112px;

    margin-top: 18px;
  }

  &__body {
    display: block;

    padding: 18px 22px;
  }

  &__title,
  &__level {
    display: flex;

    align-items: center;
    gap: 6px;
  }

  &__title {
    justify-content: space-between;

    font-size: 22px;
    letter-spacing: -0.5px;
  }

  &__level {
    margin-top: 7px;

    font-size: 15px;
    color: var(--muted);
  }

  &__desc {
    display: block;

    margin-top: 12px;
  }
}

@media (max-width: 1000px) {
  .card__body {
    padding: 14px;
  }

  .card__title {
    font-size: 18px;
  }
}

@media (max-width: 730px) {
  .card__title {
    font-size: 21px;
  }
}
</style>
