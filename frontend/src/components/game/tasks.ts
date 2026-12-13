import { GAME_ID, shuffle } from '@/shared';

type Question = {
  text: string;
  answer?: string | number;
  options: (string | number)[];
  study?: string[];
  display?: string[];
};
export const SYMBOLS = [...'🍏🍓🌻🐱🚲🌈🐬🍋🎈🌵🍉🚀⭐'];
const EVEN_CHANCE = 0.5;
const CHOICE_COUNT = 4;
const LEVELS_PER_ITEM = 2;
const DIRECTIONS = ['←', '↑', '→', '↓'];
const BASE_ARROW_COUNT = 7;
const DIGITS = [...'0123456789'];
const SERIES_LENGTH = 5;
const BASE_SERIES_START = 10;
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WEEK_OFFSET_PER_LEVEL = 3;
const MATH_RULES = {
  baseStart: 5,
  startPerLevel: 3,
  baseSteps: 2,
  levelsPerStep: 3,
  baseOperand: 4,
  operandPerLevel: 2,
  maxPositiveOffset: 4,
  negativeOffsets: [1, 2],
} as const;
const BASE_CLUE_NAMES = 3;
const LEVELS_PER_NAME = 2;
const NAMES = ['Аня', 'Боря', 'Вера', 'Глеб', 'Даша', 'Егор', 'Жанна', 'Илья'];
const random = (operand: number) => 1 + Math.floor(Math.random() * operand);
export function task(id: number, level: number): Question {
  switch (id) {
    case GAME_ID.MISSING:
      return memoryQuestion(level, true);
    case GAME_ID.ORDER:
      return memoryQuestion(level, false);
    case GAME_ID.CODE:
      return codeQuestion(level);
    case GAME_ID.ARROWS:
      return arrowQuestion(level);
    case GAME_ID.SERIES:
      return seriesQuestion(level);
    case GAME_ID.WEEK:
      return weekQuestion(level);
  }
  if (id === GAME_ID.MEMORY) {
    return {
      options: [],
      answer: undefined,
      text: 'Откройте две одинаковые карточки.',
    };
  }
  if (id === GAME_ID.MATH) {
    let answer = random(MATH_RULES.baseStart + level * MATH_RULES.startPerLevel),
      text = String(answer);
    for (
      let index = 0;
      index < MATH_RULES.baseSteps + Math.floor(level / MATH_RULES.levelsPerStep);
      index++
    ) {
      const operand = random(MATH_RULES.baseOperand + level * MATH_RULES.operandPerLevel),
        minus = answer > operand && Math.random() < EVEN_CHANCE;
      text += (minus ? ' − ' : ' + ') + operand;
      answer += minus ? -operand : operand;
    }
    return {
      text: text + ' = ?',
      answer,
      options: shuffle([
        answer,
        answer + random(MATH_RULES.maxPositiveOffset),
        ...MATH_RULES.negativeOffsets.map((offset) => answer - offset),
      ]),
    };
  }
  const order = shuffle([...NAMES]).slice(0, BASE_CLUE_NAMES + Math.floor(level / LEVELS_PER_NAME));
  const clues = order.slice(1).map((name, index) => order[index] + ' выше, чем ' + name + '.');
  const position = random(order.length);
  return {
    text:
      shuffle(clues).join(' ') +
      ' Кто занимает место № ' +
      position +
      ', если считать от самого высокого?',
    answer: order[position - 1],
    options: shuffle([...order]),
  };
}

function sample<T>(items: T[]) {
  return items[random(items.length) - 1];
}

function choices<T>(answer: T, items: T[]) {
  const others = shuffle(items.filter((item) => item !== answer)).slice(0, CHOICE_COUNT - 1);
  return shuffle([answer, ...others]);
}

function memoryQuestion(level: number, missing: boolean): Question {
  const length = CHOICE_COUNT + Math.floor(level / LEVELS_PER_ITEM);
  const study = shuffle([...SYMBOLS]).slice(0, length);
  const answer = sample(study);
  const options = choices(answer, study);
  if (missing) {
    return {
      study,
      options,
      answer,
      display: study.filter((symbol) => symbol !== answer),
      text: 'Какая картинка исчезла?',
    };
  }
  const position = study.indexOf(answer) + 1;
  return {
    study,
    options,
    answer,
    text: `Какая картинка была на месте № ${position}? Считайте слева направо.`,
  };
}

function codeQuestion(level: number): Question {
  const length = CHOICE_COUNT + Math.floor(level / LEVELS_PER_ITEM);
  const digits = Array.from({ length }, () => sample(DIGITS));
  const answer = digits.join('');
  const variants = digits.map((digit, index) => {
    const copy = [...digits];
    copy[index] = sample(DIGITS.filter((other) => other !== digit));
    return copy.join('');
  });
  return {
    text: 'Выберите код, совпадающий с образцом.',
    display: [answer],
    answer,
    options: choices(answer, variants),
  };
}

function arrowQuestion(level: number): Question {
  const target = sample(DIRECTIONS);
  const length = BASE_ARROW_COUNT + level;
  const answer = random(length);
  const others = DIRECTIONS.filter((direction) => direction !== target);
  const display = shuffle(
    Array.from({ length }, (_, index) => (index < answer ? target : sample(others))),
  );
  const first = Math.min(Math.max(0, answer - random(CHOICE_COUNT) + 1), length - CHOICE_COUNT + 1);
  return {
    text: `Сколько стрелок направлено так же, как ${target}?`,
    display,
    answer,
    options: shuffle(Array.from({ length: CHOICE_COUNT }, (_, index) => first + index)),
  };
}

function seriesQuestion(level: number): Question {
  const step = random(level + 1);
  const start = random(BASE_SERIES_START * level);
  const descending = Math.random() < EVEN_CHANCE;
  const series = Array.from({ length: SERIES_LENGTH + 1 }, (_, index) => start + step * index);
  if (descending) {
    series.reverse();
  }
  const answer = series.pop()!;
  const alternatives = Array.from(
    { length: CHOICE_COUNT * 2 },
    (_, index) => answer + index - CHOICE_COUNT,
  ).filter((value) => value >= 0);
  return {
    text: 'Какое число продолжает ряд с постоянным шагом?',
    display: [...series.map(String), '?'],
    answer,
    options: choices(answer, alternatives),
  };
}

function weekQuestion(level: number): Question {
  const start = random(DAYS.length) - 1;
  const offset = random(level * WEEK_OFFSET_PER_LEVEL);
  const forward = Math.random() < EVEN_CHANCE;
  const shift = offset % DAYS.length;
  const answer = DAYS[(start + DAYS.length + (forward ? shift : -shift)) % DAYS.length];
  return {
    text: `Сегодня ${DAYS[start]}. Отсчитайте ${offset} дн. ${forward ? 'вперёд' : 'назад'}. Какой день получится?`,
    answer,
    options: choices(answer, DAYS),
  };
}
