<template>
  <article
    v-for="badge in badges"
    :key="badge.title"
    class="progress__row">
    <Trophy
      class="progress__icon"
      :color="badge.color"
    />
    <strong class="progress__name">{{ badge.title }}</strong>
    {{ badge.description }}
    <span class="progress__date">{{ badge.date }}</span>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Trophy } from 'lucide-vue-next';

import type { Session } from '@/shared';
import { formatDay } from '@/shared';

const CONSISTENCY_GOAL = 10;

const { history } = defineProps<{ history: Session[] }>();

const badges = computed(() => {
  const sessions = history.slice().reverse();
  return [
    createBadge('Первый шаг', 'Завершить тренировку', sessions[0]),
    createBadge(
      'Без промаха',
      'Завершить игру без ошибок',
      sessions.find((session) => !session.errors),
    ),
    createBadge(
      'Постоянство',
      `Пройти ${CONSISTENCY_GOAL} тренировок`,
      sessions[CONSISTENCY_GOAL - 1],
    ),
  ];
});

function createBadge(title: string, description: string, session?: Session) {
  return {
    title,
    description,
    date: session ? formatDay(session.date) : 'Пока закрыто',
    color: session ? '#ef9228' : 'gray',
  };
}
</script>

<style scoped lang="scss">
@use '../rows';
</style>
