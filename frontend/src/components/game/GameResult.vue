<template>
  <h2 class="game__subtitle">Тренировка завершена!</h2>
  <p class="game__score">
    Точность {{ result.accuracy }}% · Ошибок {{ result.errors }} · В среднем {{ result.seconds }} с
  </p>
  <template v-if="saved">
    <p class="game__level">Следующий уровень — {{ nextLevel }}</p>
    <button
      class="app__button"
      @click="$router.push({ name: 'statistics' })">
      Моя статистика
    </button>
  </template>
  <button
    v-else-if="!saving"
    class="app__button"
    @click="$emit('retry')">
    Повторить сохранение
  </button>
</template>

<script setup lang="ts">
import type { Result } from '@/shared';

type Emits = { retry: [] };

defineProps<{
  result: Result;
  nextLevel: number;
  saved: boolean;
  saving: boolean;
}>();

defineEmits<Emits>();
</script>
