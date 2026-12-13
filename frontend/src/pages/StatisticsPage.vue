<template>
  <section class="progress">
    <h1 class="progress__title">Статистика</h1>
    <p class="progress__profile">
      {{ user.name }} · {{ user.email || 'Демо-профиль' }} · Тренировок
      {{ user.history.length }}
    </p>
    <template v-if="user.history.length">
      <ProgressCharts :history="user.history"
      />
      <SessionHistory
      />
    </template>
    <p
      v-else
      class="progress__empty">
      Сыграйте первую игру, чтобы увидеть результаты.
    </p>
  </section>
</template>

<script setup lang="ts">
import { ProgressCharts, SessionHistory } from '@/components/statistics';
import { useSession } from '@/shared';

const { profile: user } = useSession();
</script>

<style scoped lang="scss">
.progress {
  overflow-wrap: anywhere;
}
</style>
