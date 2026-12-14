import { http, HttpResponse } from 'msw';
import { setupWorker } from 'msw/browser';

import type { Credentials, Profile, Result, Session, Settings } from '@/shared';
import { FULL_PERCENT, GAME_ID } from '@/shared';

import { badges } from './badges';

interface Database {
  current: string | null;
  users: Record<
    string,
    Omit<Profile, 'games' | 'badges'> & { reports?: string[]; salt?: string; hash?: string }
  >;
}
const STORAGE_KEY = 'boost';
const PASSWORD_ITERATIONS = 200_000;
const PASSWORD_BITS = 256;
const BAD_REQUEST = 400;
const DIFFICULTY = {
  min: 1,
  max: 10,
  raiseAccuracy: 85,
  lowerAccuracy: 60,
  fastSeconds: 5,
  slowSeconds: 12,
  step: 1,
} as const;
const GAMES = [
  {
    id: GAME_ID.MEMORY,
    title: 'Парные карточки',
    category: 'Память',
    description: 'Найдите все пары одинаковых картинок.',
  },
  {
    id: GAME_ID.MATH,
    title: 'Цепочка чисел',
    category: 'Внимание',
    description: 'Решите цепочку примеров в уме.',
  },
  {
    id: GAME_ID.LOGIC,
    title: 'Логический квест',
    category: 'Логика',
    description: 'Разгадайте загадки с помощью подсказок.',
  },
  {
    id: GAME_ID.MISSING,
    title: 'Что исчезло?',
    category: 'Память',
    description: 'Запомните картинки и найдите пропавшую.',
  },
  {
    id: GAME_ID.CODE,
    title: 'Точный код',
    category: 'Внимание',
    description: 'Найдите точную копию кода среди похожих.',
  },
  {
    id: GAME_ID.SERIES,
    title: 'Числовой ряд',
    category: 'Логика',
    description: 'Найдите шаг ряда и продолжите его.',
  },
  {
    id: GAME_ID.ORDER,
    title: 'Запомни порядок',
    category: 'Память',
    description: 'Вспомните, какая картинка стояла на указанном месте.',
  },
  {
    id: GAME_ID.ARROWS,
    title: 'Счёт стрелок',
    category: 'Внимание',
    description: 'Сосчитайте стрелки заданного направления.',
  },
  {
    id: GAME_ID.WEEK,
    title: 'Дни недели',
    category: 'Логика',
    description: 'Определите день недели до или после заданной даты.',
  },
];
const DEMO_HISTORY = [
  { daysAgo: 1, accuracy: 90, seconds: 2 },
  { daysAgo: 2, accuracy: FULL_PERCENT, seconds: 2.5 },
  { daysAgo: 3, accuracy: 75, seconds: 3 },
  { daysAgo: 5, accuracy: 80, seconds: 3.5 },
  { daysAgo: 6, accuracy: 60, seconds: 4 },
  { daysAgo: 7, accuracy: 75, seconds: 4.5 },
  { daysAgo: 8, accuracy: 90, seconds: 5 },
  { daysAgo: 10, accuracy: 65, seconds: 5.5 },
];
const DEMO_LEVEL = 2;
function createDemo() {
  return {
    name: 'Анна',
    history: DEMO_HISTORY.map(({ daysAgo, accuracy, seconds }, index) => {
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      return {
        id: daysAgo,
        game: GAMES[index % GAMES.length].id,
        date: date.getTime(),
        accuracy,
        seconds,
        level: DEMO_LEVEL,
        errors: accuracy === FULL_PERCENT ? 0 : 1,
      };
    }),
  };
}
function nextLevel(previous?: Session) {
  const { min, max, step, raiseAccuracy, lowerAccuracy, fastSeconds, slowSeconds } = DIFFICULTY;
  if (!previous) {
    return min;
  }
  const { level, accuracy, seconds } = previous;
  if (accuracy >= raiseAccuracy && seconds <= fastSeconds) {
    return Math.min(max, level + step);
  }
  if (accuracy < lowerAccuracy || seconds > slowSeconds) {
    return Math.max(min, level - step);
  }
  return level;
}
function currentUser(db: Database) {
  return db.current ? db.users[db.current] : undefined;
}
function persist(db: Database) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return HttpResponse.json(profile(db));
}
const read = (): Database =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || {
    current: 'demo',
    users: { demo: createDemo() },
  };
function profile(db: Database): Profile | null {
  const user = currentUser(db);
  if (!user) {
    return null;
  }
  const { name, email, dark, notify, history } = user;
  return {
    name,
    email,
    dark,
    notify,
    history,
    badges: badges.map(({ title, description, gameCategory, count, perfect }) => {
      const matches = history.filter(
        (s) =>
          (!perfect || !s.errors) &&
          (!gameCategory || GAMES.find((g) => g.id === s.game)?.category === gameCategory),
      );
      return {
        title,
        description,
        category: gameCategory || (perfect ? 'Точность' : 'Регулярность'),
        date: matches.at(-count)?.date ?? null,
      };
    }),
    games: GAMES.map((game) => ({
      ...game,
      level: nextLevel(history.find((session) => session.game === game.id)),
    })),
  };
}
async function digest(password: string, salt: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  return Array.from(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: enc.encode(salt),
          iterations: PASSWORD_ITERATIONS,
          hash: 'SHA-256',
        },
        key,
        PASSWORD_BITS,
      ),
    ),
  ).join('-');
}
const fail = (message: string) => HttpResponse.json({ message }, { status: BAD_REQUEST });
export const worker = setupWorker(
  http.get('/api/profile', () => HttpResponse.json(profile(read()))),
  http.post('/api/:action', async ({ params, request }) => {
    const db = read(),
      user = currentUser(db);
    switch (params.action) {
      case 'register':
      case 'login': {
        const body = (await request.json()) as Credentials;
        const email = body.email.trim().toLowerCase();
        const existing = db.users[email];
        if (params.action === 'register') {
          if (existing) {
            return fail('Этот адрес уже занят');
          }
          const salt = crypto.randomUUID();
          db.users[email] = {
            name: body.name.trim(),
            email,
            salt,
            hash: await digest(body.password, salt),
            history: [],
          };
        } else if (
          !existing?.salt ||
          existing.hash !== (await digest(body.password, existing.salt))
        ) {
          return fail('Проверьте почту и пароль');
        }
        db.current = email;
        break;
      }
      case 'demo':
        db.current = 'demo';
        break;
      case 'logout':
        db.current = null;
        break;
      case 'reports': {
        const { message } = (await request.json()) as { message: string };
        if (!user || !message.trim() || message.length > 2000) {
          return fail('Проверьте сообщение');
        }
        (user.reports ??= []).push(message.trim());
        break;
      }
      case 'password':
      case 'delete-account': {
        const { password, newPassword } = (await request.json()) as {
          password: string;
          newPassword?: string;
        };
        if (!db.current || !user?.salt || (await digest(password, user.salt)) !== user.hash) {
          return fail('Неверный текущий пароль');
        }
        if (params.action === 'delete-account') {
          delete db.users[db.current];
          db.current = null;
        } else {
          if (
            !newPassword ||
            newPassword.length < 8 ||
            newPassword.length > 128 ||
            password === newPassword
          ) {
            return fail('Проверьте новый пароль');
          }
          user.salt = crypto.randomUUID();
          user.hash = await digest(newPassword, user.salt);
        }
        break;
      }
      case 'settings': {
        if (!user) {
          return fail('Войдите в профиль');
        }
        const body = (await request.json()) as Settings;
        Object.assign(user, {
          dark: body.dark,
          notify: body.notify,
          name: body.name.trim(),
        });
        break;
      }
      case 'sessions': {
        if (!user) {
          return fail('Войдите в профиль');
        }
        const body = (await request.json()) as Result;
        user.history.unshift({
          ...body,
          date: Date.now(),
          id: crypto.randomUUID(),
        });
        break;
      }
      default:
        return fail('Неизвестный запрос');
    }
    return persist(db);
  }),
  http.delete('/api/sessions/:id', ({ params }) => {
    const db = read(),
      user = currentUser(db);
    if (!user) {
      return fail('Войдите в профиль');
    }
    user.history = user.history.filter((session) => String(session.id) !== params.id);
    return persist(db);
  }),
);
