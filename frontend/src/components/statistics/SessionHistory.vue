<template>
  <h2 class="progress__subtitle">История игр</h2>
  <article
    v-for="session in sessions"
    :key="session.id"
    class="progress__row">
    <strong class="progress__name">{{ session.title }}</strong>
    {{ session.displayDate }} · Ур. {{ session.level }} · {{ session.accuracy }}% ·
    {{ session.seconds }} с · Ошибок
    {{ session.errors }}
    <button
      class="progress__delete"
      aria-label="Удалить результат"
      @click="remove(session.id)">
      <Trash2
        class="progress__icon"
        :size="ICON_SIZE.STANDARD"
      />
    </button>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Trash2 } from 'lucide-vue-next';

import { formatDay, ICON_SIZE, SESSIONS_API, useSession } from '@/shared';

const { profile: user, request } = useSession();

const sessions = computed(() => {
  const titles = new Map(user.value.games.map((game) => [game.id, game.title]));
  return user.value.history.map((session) => ({
    ...session,
    title: titles.get(session.game),
    displayDate: formatDay(session.date),
  }));
});

function remove(id: string | number) {
  if (confirm('Удалить результат тренировки?')) {
    request(SESSIONS_API.remove, id);
  }
}
</script>

<style scoped lang="scss">
@use '../rows';
</style>
