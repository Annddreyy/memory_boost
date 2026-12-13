<template>
  <section class="home">
    <h1 class="home__title">Привет, {{ user.name }}! 👋</h1>
    <p class="home__intro">
      {{ greeting }}
    </p>
    <div class="dashboard">
      <DailyGame
        v-if="recommended"
        :recommended
      />
      <WeekSummary
        :today
        :days
      />
    </div>
    <GameCatalog preview
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';

import { GameCatalog } from '@/components/games';
import { DailyGame, WeekSummary } from '@/components/home';
import { formatDay, useSession } from '@/shared';

const CLOCK_REFRESH_MS = 60_000;

const { profile: user } = useSession();

const today = ref(new Date());

const days = computed(() => new Set(user.value.history.map((session) => formatDay(session.date))));
const greeting = computed(() =>
  user.value.notify && !days.value.has(formatDay(today.value))
    ? 'Напоминание на сегодня — пора потренироваться!'
    : 'Готовы немного размять мозг?',
);
const recommended = computed(() => {
  const { games, history } = user.value;
  const currentDay = formatDay(today.value);
  const playedToday = new Set(
    history
      .filter((session) => formatDay(session.date) === currentDay)
      .map((session) => session.game),
  );
  const unplayed = games.find((game) => !playedToday.has(game.id));
  if (unplayed || !games.length) {
    return unplayed;
  }
  const lastIndex = games.findIndex((game) => game.id === history[0]?.game);
  return games[(lastIndex + 1) % games.length];
});

const timer = setInterval(() => (today.value = new Date()), CLOCK_REFRESH_MS);

onUnmounted(() => clearInterval(timer));
</script>

<style scoped lang="scss">
.home {
  &__title {
    margin: 0;

    font-size: clamp(30px, 4vw, 40px);
    letter-spacing: -1.4px;
    overflow-wrap: anywhere;
  }

  &__intro {
    margin: 2px 0 25px;

    font-size: 19px;
    color: var(--muted);
  }
}

.dashboard {
  display: grid;

  grid-template-columns: 1.85fr 1fr;
  gap: 22px;
}

@media (max-width: 1000px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
}
</style>
