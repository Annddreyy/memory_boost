<template>
  <div class="progress__charts">
    <article
      v-for="chart in charts"
      :key="chart.key"
      class="progress__chart">
      <strong class="progress__metric">
        {{ chart.label }} · {{ chart.latest }} {{ chart.unit }}
      </strong>
      <div class="progress__bars">
        <div
          v-for="bar in chart.bars"
          :key="bar.id"
          class="progress__bar"
          :title="bar.date"
          :style="{ height: bar.height }">
          <span class="progress__value">{{ bar.value }}</span>
        </div>
      </div>
      <span
        v-if="chart.delta"
        class="progress__delta">
        {{ chart.delta }} к прошлой игре
      </span>
    </article>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue';

import type { Session } from '@/shared';
import { formatDay, FULL_PERCENT, SECONDS_PRECISION } from '@/shared';

const HISTORY_LIMIT = 8;
const MIN_BAR_PERCENT = 2;
const MAX_BAR_PERCENT = 80;
const METRICS = [
  { key: 'accuracy', label: 'Точность', unit: '%', deltaUnit: 'п. п.' },
  { key: 'seconds', label: 'Время ответа', unit: 'с', deltaUnit: 'с' },
] as const;

const { history } = defineProps<{ history: Session[] }>();

const charts = computed(() => {
  const [latest, previous] = history;
  if (!latest) {
    return [];
  }
  const sessions = history.slice(0, HISTORY_LIMIT).reverse();
  return METRICS.map(({ key, label, unit, deltaUnit }) => {
    const maximum =
      key === 'accuracy' ? FULL_PERCENT : Math.max(...sessions.map((session) => session.seconds));
    const bars = sessions.map((session) => {
      const value = session[key];
      const percent = maximum ? (MAX_BAR_PERCENT * value) / maximum : 0;
      return {
        id: session.id,
        date: formatDay(session.date),
        value,
        height: Math.max(MIN_BAR_PERCENT, percent) + '%',
      };
    });
    const difference = previous
      ? Number((latest[key] - previous[key]).toFixed(SECONDS_PRECISION))
      : undefined;
    const delta =
      difference === undefined ? '' : (difference > 0 ? '+' : '') + difference + ' ' + deltaUnit;
    return { key, label, unit, bars, latest: latest[key], delta };
  });
});
</script>
<style scoped lang="scss">
.progress {
  overflow-wrap: anywhere;

  &__charts {
    display: grid;

    grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
    gap: 20px;
  }

  &__chart {
    padding: 18px;

    border-radius: 18px;

    background: var(--panel);
  }

  &__bars {
    display: flex;
    height: 160px;

    align-items: end;
    gap: 6px;

    margin: 15px 0;
  }

  &__bar {
    position: relative;

    max-width: 55px;

    flex: 1;

    border-radius: 6px 6px 0 0;

    background: #ad96ed;
  }

  &__chart:last-child &__bar {
    background: #68c59e;
  }

  &__value {
    position: absolute;
    bottom: 100%;

    width: 100%;

    font-size: 13px;
    text-align: center;
  }
}
</style>
