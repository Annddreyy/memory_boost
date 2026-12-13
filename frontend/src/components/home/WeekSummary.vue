<template>
  <section class="week">
    <div class="week__heading">
      <CalendarDays class="week__icon"
      />
      Моя неделя
    </div>
    <div class="week__days">
      <div
        v-for="weekday in week"
        :key="weekday.name"
        class="week__day">
        {{ weekday.name }}
        <span
          :class="`week__date${weekday.isToday ? ' week__date--today' : ''}${weekday.completed ? ' week__date--done' : ''}`">
          <Check
            v-if="weekday.completed"
            class="week__check"
            :size="ICON_SIZE.STANDARD"
          />
          <template v-else>{{ weekday.date }}</template>
        </span>
      </div>
    </div>
    <div class="week__footer">
      <Flame
        class="week__fire"
        fill="#ff9746"
        color="#f86830"
      />
      Дней подряд — {{ streak }}
      <button
        class="week__link"
        @click="$router.push({ name: 'statistics' })">
        Статистика
        <ChevronRight
          class="week__arrow"
          :size="ICON_SIZE.CHEVRON"
        />
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { CalendarDays, Check, ChevronRight, Flame } from 'lucide-vue-next';

import { formatDay, ICON_SIZE } from '@/shared';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MONDAY_INDEX = 1;

const { today, days } = defineProps<{ today: Date; days: Set<string> }>();

const week = computed(() => {
  const currentDay = formatDay(today);
  const daysSinceMonday = (today.getDay() + WEEKDAYS.length - MONDAY_INDEX) % WEEKDAYS.length;
  return WEEKDAYS.map((name, index) => {
    const date = offset(index - daysSinceMonday);
    const key = formatDay(date);
    return {
      name,
      date: date.getDate(),
      isToday: key === currentDay,
      completed: days.has(key),
    };
  });
});
const streak = computed(() => {
  let daysAgo = days.has(formatDay(today)) ? 0 : 1;
  let count = 0;
  while (days.has(formatDay(offset(-daysAgo)))) {
    count++;
    daysAgo++;
  }
  return count;
});

function offset(daysFromToday: number) {
  const date = new Date(today);
  date.setDate(date.getDate() + daysFromToday);
  return date;
}
</script>

<style scoped lang="scss">
.week {
  display: flex;

  flex-direction: column;
  justify-content: space-between;
  gap: 20px;

  padding: 26px;

  border: 1px solid var(--line);
  border-radius: 25px;

  background: var(--panel);

  overflow: hidden;

  &__heading,
  &__footer,
  &__days,
  &__link {
    display: flex;

    align-items: center;
    gap: 9px;
  }

  &__heading {
    font-size: 22px;
    font-weight: 800;
  }

  &__days {
    justify-content: space-between;
    gap: 3px;
  }

  &__day {
    font-size: 14px;
    text-align: center;
    color: var(--muted);
  }

  &__date {
    display: grid;
    width: clamp(31px, 3vw, 40px);
    aspect-ratio: 1;

    place-items: center;

    margin-top: 10px;

    font-size: 16px;
    font-weight: 750;

    border-radius: 50%;

    background: var(--bg);

    &--today {
      color: var(--accent);

      box-shadow: inset 0 0 0 2px #fa7046;
    }

    &--done {
      color: #186444;

      background: #d6f3df;
    }
  }

  &__footer {
    padding-top: 14px;

    font-size: 15px;
    font-weight: 750;

    border-top: 1px solid var(--line);
  }

  .week__link {
    gap: 1px;

    margin-left: auto;

    color: var(--accent);
  }
}

@media (max-width: 1000px) {
  .week {
    gap: 12px;
  }
}

@media (max-width: 730px) {
  .week {
    padding: 16px;

    &__footer {
      gap: 4px;

      font-size: 14px;
    }
  }
}
</style>
