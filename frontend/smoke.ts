import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = 'http://localhost:4173';
const TIMEOUT_MS = 5000;
const VIEWPORT_WIDTHS = [1280, 375, 320];
const VIEWPORT_HEIGHT = 800;
const CATEGORIES = ['Память', 'Внимание', 'Логика'];
const GAMES_PER_CATEGORY = 3;
const TOTAL_GAMES = CATEGORIES.length * GAMES_PER_CATEGORY;
const NEW_GAME_START = 3;
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const FIRST_LEVEL_QUESTIONS = 5;
const TEST_CREDENTIALS = { name: 'Тест', email: 'test@example.org', password: 'password' };
const browser = await chromium.launch({
  channel: process.env.BROWSER || 'msedge',
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(TIMEOUT_MS);
  const failed: string[] = [];
  page.on('requestfailed', (req) => failed.push(req.url() + ' ' + req.failure()?.errorText));
  page.on('pageerror', (err) => failed.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log(msg.text());
    }
  });
  const waitForLogo = () =>
    page.locator('.header__logo').evaluate((logo: HTMLImageElement) => logo.decode());
  await page.goto(PREVIEW_URL);
  const click = (s: string) => page.locator(s).first().click();
  const button = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.waitForSelector('.hero');
  await page.waitForSelector('.week');
  await waitForLogo();
  for (const width of VIEWPORT_WIDTHS) {
    await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
  }
  await page.goto(PREVIEW_URL + '/games/1');
  await page.waitForSelector('.game__option');
  await button('Достижения');
  await page.waitForURL('**/achievements');
  await page.waitForSelector('.progress__row');
  assert.equal(await page.locator('.progress__row').count(), 23);
  assert.equal(await page.locator('.achievements h2').count(), 5);
  await page.goBack();
  await page.waitForSelector('.game__option');
  await button('Настройки');
  await button('Выйти из профиля');
  await page.waitForURL('**/login');
  await waitForLogo();
  await page.goto(PREVIEW_URL + '/statistics');
  await page.waitForURL('**/login?**');
  await button('Зарегистрироваться');
  for (const [i, value] of Object.values(TEST_CREDENTIALS).entries()) {
    await page.locator('.account__input').nth(i).fill(value);
  }
  await button('Создать профиль');
  await page.waitForURL('**/statistics');
  await button('Главная');
  await page.waitForSelector('.hero');
  await waitForLogo();
  await page.context().setOffline(true);
  await button('Игры');
  await page.reload();
  await waitForLogo();
  await page.waitForSelector('.card');
  for (const category of CATEGORIES) {
    await button(category);
    assert.deepEqual(
      await page.locator('.card__tag').allTextContents(),
      Array(GAMES_PER_CATEGORY).fill(category),
    );
  }
  await button('Все');
  assert.equal(await page.locator('.card').count(), TOTAL_GAMES);
  await page
    .locator('.card__art')
    .evaluateAll((images) =>
      Promise.all(images.map((image) => (image as HTMLImageElement).decode())),
    );
  console.log('catalog filters OK');
  await button('Главная');
  await page.waitForSelector('.hero');
  console.log('registration, offline OK');
  for (let i = 0; i < TOTAL_GAMES; i++) {
    await button('Игры');
    await page.locator('.card').nth(i).click();
    if (!i) {
      const cards = page.locator('.game__option');
      const seen: Record<number, string | null> = {};
      while (await cards.count()) {
        await page.waitForSelector('.game__option:enabled,.game__score');
        if (await page.locator('.game__score').count()) {
          break;
        }
        const indices = await cards.evaluateAll((els) =>
          els.flatMap((el, j) => (el.matches(':disabled') ? [] : [j])),
        );
        const a = indices.find((j) => !seen[j]) ?? indices[0];
        await cards.nth(a).click();
        seen[a] = await cards.nth(a).getAttribute('aria-label');
        const b =
          indices.find((j) => j !== a && seen[j] === seen[a]) ??
          indices.find((j) => j !== a && !seen[j]) ??
          indices.find((j) => j !== a);
        assert.ok(b !== undefined);
        await cards.nth(b).click();
        seen[b] = await cards.nth(b).getAttribute('aria-label');
      }
    } else if (i >= NEW_GAME_START) {
      const title = await page.innerText('.game__title');
      const items = () => page.locator('.game__item').allTextContents();
      for (let round = 0; round < FIRST_LEVEL_QUESTIONS; round++) {
        let answer = '';
        if (title === 'Что исчезло?' || title === 'Запомни порядок') {
          await page.waitForSelector('.game .app__button');
          const original = await items();
          await button('Готово, скрыть');
          const remaining = await items();
          const position = Number((await page.innerText('.game__question')).match(/\d+/)?.[0]);
          answer =
            title === 'Что исчезло?'
              ? original.find((item) => !remaining.includes(item))!
              : original[position - 1];
        } else {
          await page.waitForSelector('.game__option:enabled');
          const question = await page.innerText('.game__question');
          const sample = await items();
          switch (title) {
            case 'Точный код':
              answer = sample[0];
              break;
            case 'Счёт стрелок':
              answer = String(sample.filter((arrow) => question.includes(arrow)).length);
              break;
            case 'Числовой ряд':
              answer = String(Number(sample.at(-2)) + Number(sample[1]) - Number(sample[0]));
              break;
            case 'Дни недели': {
              const today = WEEKDAYS.findIndex((day) => question.includes(day));
              const shift =
                Number(question.match(/\d+/)?.[0]) * (question.includes('назад') ? -1 : 1);
              answer = WEEKDAYS[(today + shift + WEEKDAYS.length) % WEEKDAYS.length];
              break;
            }
            default:
              throw Error(title);
          }
        }
        await button(answer);
      }
      await page.waitForSelector('.game__score');
      assert.match(await page.innerText('.game__score'), /100%/);
    } else {
      for (let n = 0; n < FIRST_LEVEL_QUESTIONS; n++) {
        await click('.game__option:enabled');
      }
    }
    await page.waitForSelector('.game__level');
    assert.match(await page.innerText('.game__level'), /\d+$/);
    await button('Моя статистика');
    await page.waitForSelector('.progress__row');
    assert.equal(await page.locator('.progress__row').count(), i + 1);
    console.log('game', i, 'OK');
  }

  await button('Настройки');
  await button('Выйти из профиля');
  await page.locator('input[type=email]').fill(TEST_CREDENTIALS.email);
  await page.locator('input[type=password]').fill(TEST_CREDENTIALS.password);
  await button('Войти');
  await click('.week__link');
  await page.waitForSelector('.progress__row');
  page.once('dialog', (dialog) => dialog.accept());
  await click('.progress__delete');
  await page.waitForFunction(
    (expected) => document.querySelectorAll('.progress__row').length === expected,
    TOTAL_GAMES - 1,
  );
  await button('Настройки');
  await page.getByText('Помощь', { exact: true }).click();
  await page.locator('textarea').fill('Проверка формы');
  await button('Сохранить в браузере');
  await page.getByText('Сохранено в браузере', { exact: true }).waitFor();
  await page.getByText('Смена пароля', { exact: true }).click();
  await page.getByLabel('Текущий пароль').fill(TEST_CREDENTIALS.password);
  const replacement = 'updated-password';
  await page.getByLabel('Новый пароль (8').fill(replacement);
  await page.getByLabel('Повторите новый пароль').fill(replacement);
  await button('Изменить пароль');
  await page.getByText('Пароль изменён', { exact: true }).waitFor();
  await page.getByText('Удаление аккаунта', { exact: true }).click();
  await page.getByLabel('Пароль для удаления').fill(replacement);
  await page.getByLabel('Подтверждаю удаление аккаунта').check();
  await button('Удалить аккаунт навсегда');
  await page.waitForURL('**/login');
  assert.deepEqual(failed, []);
  console.log('login and deletion OK');
} finally {
  await browser.close();
}
