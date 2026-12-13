<template>
  <section class="game">
    <button
      class="game__back"
      :disabled="saving"
      @click="$router.push({ name: 'games' })">
      ← К играм
    </button>
    <h1 class="game__title">{{ title }}</h1>
    <template v-if="!result">
      <div class="game__info">
        Уровень {{ level }} · {{ round }} из {{ count }} · Ошибок {{ errors }}
      </div>
      <progress
        class="game__progress"
        :value="round"
        :max="count"
      />
      <p
        class="game__question"
        aria-live="polite">
        {{ studying ? 'Запомните картинки слева направо.' : question.text }}
      </p>
      <div
        v-if="displayItems"
        class="game__sample">
        <span
          v-for="(item, index) in displayItems"
          :key="index"
          class="game__item">
          {{ item }}
        </span>
      </div>
      <button
        v-if="studying"
        class="app__button"
        @click="finishStudy">
        Готово, скрыть
      </button>
      <div
        v-else
        :class="`game__grid${isMemory ? ' game__grid--cards' : ''}${isCode ? ' game__grid--codes' : ''}`">
        <button
          v-for="option in options"
          :key="option.index"
          :class="`game__option${option.open ? ' game__option--open' : ''}`"
          :aria-label="option.ariaLabel"
          :disabled="option.disabled"
          @click="select(option.value)">
          <span
            v-if="isCode"
            class="game__code">
            {{ option.label }}
          </span>
          <GameCanvas
            v-else
            :label="option.label"
          />
        </button>
      </div>
      <p
        class="game__feedback"
        aria-live="polite">
        {{ message }}
      </p>
    </template>
    <GameResult
      v-else
      :result
      :next-level
      :saved
      :saving
      @retry="save"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';

import type { Game, Result } from '@/shared';
import {
  FULL_PERCENT,
  GAME_ID,
  SECONDS_PRECISION,
  SESSIONS_API,
  shuffle,
  useSession,
} from '@/shared';

import GameCanvas from './GameCanvas.vue';
import GameResult from './GameResult.vue';
import { SYMBOLS, task } from './tasks';

const BASE_PAIR_COUNT = 3;
const BASE_QUESTION_COUNT = 4;
const LEVELS_PER_QUESTION = 2;
const PAIR_SIZE = 2;
const CORRECT_DELAY_MS = 500;
const INCORRECT_DELAY_MS = 1200;
const MS_PER_SECOND = 1000;

const { game } = defineProps<{ game: Game }>();

const { request } = useSession();

const { id, level, title } = game;
const isCode = id === GAME_ID.CODE;
const isMemory = id === GAME_ID.MEMORY;
const count = isMemory
  ? BASE_PAIR_COUNT + level
  : BASE_QUESTION_COUNT + Math.ceil(level / LEVELS_PER_QUESTION);
const symbols = SYMBOLS.slice(0, count);
const deck = isMemory ? shuffle([...symbols, ...symbols]) : [];

const opened = ref<number[]>([]);
const matched = ref<number[]>([]);
const round = ref(0);
const errors = ref(0);
const message = ref('');
const result = ref<Result>();
const saving = ref(false);
const saved = ref(false);
const question = ref(task(id, level));
const studying = ref(Boolean(question.value.study));

const startedAt = Date.now();
let start = performance.now();
let elapsed = 0;
let attempts = 0;
let timer: ReturnType<typeof setTimeout>;

const nextLevel = computed(() => game.level);
const displayItems = computed(() =>
  studying.value ? question.value.study : question.value.display,
);
const locked = computed(() => studying.value || !!message.value || !!result.value);
const options = computed(() => {
  const items = isMemory ? deck : question.value.options;
  return items.map((item, index) => {
    const matchedCard = matched.value.includes(index);
    const open = isMemory && (opened.value.includes(index) || matchedCard);
    const hidden = isMemory && !open;
    return {
      index,
      open,
      value: isMemory ? index : item,
      label: hidden ? '?' : String(item),
      ariaLabel: hidden ? 'Карточка ' + (index + 1) : String(item),
      disabled: locked.value || matchedCard,
    };
  });
});

onUnmounted(() => clearTimeout(timer));

function finishStudy() {
  studying.value = false;
  start = performance.now();
}

function select(value: string | number) {
  if (locked.value) {
    return;
  }
  let ok;
  if (isMemory) {
    if (typeof value !== 'number') {
      return;
    }
    if (opened.value.includes(value) || matched.value.includes(value)) {
      return;
    }
    opened.value.push(value);
    if (opened.value.length < PAIR_SIZE) {
      return;
    }
    ok = deck[opened.value[0]] === deck[value];
    if (ok) {
      matched.value.push(...opened.value);
    }
  } else {
    ok = value === question.value.answer;
  }
  elapsed += performance.now() - start;
  attempts++;
  if (!ok) {
    errors.value++;
  }
  if (ok || !isMemory) {
    round.value++;
  }
  message.value = ok
    ? 'Верно!'
    : isMemory
      ? 'Попробуйте другую пару'
      : 'Ответ — ' + question.value.answer;
  timer = setTimeout(
    () => {
      opened.value = [];
      message.value = '';
      if (round.value === count) {
        result.value = {
          game: id,
          startedAt,
          level,
          errors: errors.value,
          accuracy: Math.round((FULL_PERCENT * (attempts - errors.value)) / attempts),
          seconds: +(elapsed / attempts / MS_PER_SECOND).toFixed(SECONDS_PRECISION),
        };
        save();
      } else {
        question.value = task(id, level);
        studying.value = Boolean(question.value.study);
        start = performance.now();
      }
    },
    ok ? CORRECT_DELAY_MS : INCORRECT_DELAY_MS,
  );
}

async function save() {
  if (!result.value) {
    return;
  }
  saving.value = true;
  saved.value = await request(SESSIONS_API.create, result.value);
  saving.value = false;
}
</script>

<style scoped lang="scss">
.game {
  max-width: 740px;

  margin: auto;

  text-align: center;

  &__title {
    margin: 10px 0;
  }

  &__progress {
    width: 100%;

    accent-color: #348964;
  }

  &__question {
    font-size: 22px;
    font-weight: 750;
  }

  &__sample {
    display: flex;

    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;

    margin: 0 auto 24px;
    padding: 16px;

    font-size: clamp(24px, 5vw, 36px);
    font-weight: 800;

    border-radius: 16px;

    background: var(--panel);
  }

  &__item {
    font-variant-numeric: tabular-nums;
  }

  &__grid {
    display: grid;
    max-width: 460px;

    grid-template-columns: repeat(2, 1fr);
    gap: 9px;

    margin: auto;

    &--codes {
      grid-template-columns: 1fr;
    }

    &--cards {
      max-width: 680px;

      grid-template-columns: repeat(4, 1fr);
    }
  }

  &__code {
    font-family: monospace;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: 2px;
    color: #292638;
  }

  .game__option {
    min-height: 64px;

    border-radius: 14px;

    background: #e2d6ff;

    transition: background 0.2s;

    &--open {
      background: #beefd8;
    }
  }

  &__feedback {
    font-size: 22px;
    font-weight: 800;
  }
}
</style>
