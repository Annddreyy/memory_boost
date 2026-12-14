<template>
  <p>Получено {{ badges.filter((b) => b.date !== null).length }} из {{ badges.length }}</p>
  <section
    v-for="group in groups"
    :key="group.title">
    <h2>
      {{ group.title }} · {{ group.items.filter((b) => b.date !== null).length }}/{{
        group.items.length
      }}
    </h2>
    <article
      v-for="badge in group.items"
      :key="badge.title"
      class="progress__row">
      <Trophy
        class="progress__icon"
        :color="badge.date !== null ? '#ef9228' : 'var(--muted)'"
      />
      <strong class="progress__name">{{ badge.title }}</strong>
      {{ badge.description }}
      <span class="progress__date">
        {{ badge.date !== null ? formatDay(badge.date) : 'Пока закрыто' }}
      </span>
    </article>
  </section>
</template>
<script setup lang="ts">
import { computed } from 'vue';

import { Trophy } from '@lucide/vue';

import type { Badge } from '@/shared';
import { formatDay } from '@/shared';
const { badges } = defineProps<{ badges: Badge[] }>();
const groups = computed(() =>
  Array.from(new Set(badges.map((b) => b.category)), (title) => ({
    title,
    items: badges.filter((b) => b.category === title),
  })),
);
</script>
<style scoped lang="scss">
@use '../rows';
</style>
