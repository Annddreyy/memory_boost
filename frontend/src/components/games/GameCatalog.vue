<template>
  <section
    class="catalog"
    @touchstart.passive="touch = $event.touches[0]"
    @touchend.passive="swipe">
    <div class="catalog__heading">
      <component
        :is="!preview ? 'h1' : 'h2'"
        class="catalog__title">
        {{ !preview ? 'Каталог игр' : 'Игры для вас' }}
      </component>
      <button
        v-if="preview"
        class="catalog__link"
        @click="$router.push({ name: 'games' })">
        Все игры
        <ArrowRight
          class="catalog__arrow"
          :size="ICON_SIZE.STANDARD"
        />
      </button>
    </div>
    <div
      v-if="!preview"
      class="catalog__filters">
      <button
        v-for="category in categories"
        :key="category"
        :class="`catalog__filter${filter === category ? ' catalog__filter--active' : ''}`"
        @click="filter = category">
        {{ category || 'Все' }}
      </button>
    </div>
    <div class="catalog__grid">
      <GameCard
        v-for="game in filteredGames"
        :key="game.id"
        :game
        :preview
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { ArrowRight } from 'lucide-vue-next';

import { ICON_SIZE, useSession } from '@/shared';

import GameCard from './GameCard.vue';

const MIN_SWIPE_DISTANCE_PX = 65;
const MIN_HORIZONTAL_RATIO = 2;
const ALL_CATEGORIES = '';

const { preview } = defineProps<{ preview?: boolean }>();

const { profile: user } = useSession();

const filter = ref(ALL_CATEGORIES);
const touch = ref<Touch | null>(null);

const categories = computed(() => [
  ALL_CATEGORIES,
  ...new Set(user.value.games.map((game) => game.category)),
]);
const filteredGames = computed(() =>
  filter.value === ALL_CATEGORIES
    ? user.value.games
    : user.value.games.filter((game) => game.category === filter.value),
);

function swipe(event: TouchEvent) {
  if (!touch.value || preview) {
    return;
  }
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.value.clientX;
  if (
    Math.abs(dx) < MIN_SWIPE_DISTANCE_PX ||
    Math.abs(dx) < MIN_HORIZONTAL_RATIO * Math.abs(end.clientY - touch.value.clientY)
  ) {
    return;
  }
  const options = categories.value;
  const nextIndex =
    (options.indexOf(filter.value) - Math.sign(dx) + options.length) % options.length;
  filter.value = options[nextIndex];
}
</script>

<style scoped lang="scss">
.catalog {
  &__heading,
  &__link,
  &__filters {
    display: flex;

    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  &__heading {
    justify-content: space-between;

    margin: 34px 0 18px;
  }

  &__title {
    margin: 0;

    font-size: 29px;
    letter-spacing: -0.8px;
  }

  .catalog__link {
    font-weight: 800;
    color: var(--accent);
  }

  &__grid {
    display: grid;

    grid-template-columns: repeat(3, 1fr);
    gap: 22px;
  }

  &__filters {
    margin-bottom: 20px;
  }

  .catalog__filter {
    padding: 6px 16px;

    border-radius: 20px;

    background: var(--panel);

    &--active {
      color: var(--accent);

      background: var(--soft);
    }
  }
}

@media (max-width: 1000px) {
  .catalog__grid {
    gap: 12px;
  }
}

@media (max-width: 730px) {
  .catalog__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 730px) {
  .catalog__title {
    font-size: 24px;
  }
}
</style>
