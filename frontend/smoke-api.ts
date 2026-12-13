import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const target = process.env.TEST_API_URL;
assert.ok(target, 'Запустите тест через manage.py test training.browser_test');
const server = await preview({
  configFile: false,
  preview: { host: '127.0.0.1', port: 4180, proxy: { '/api': { target, changeOrigin: false } } },
});
const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' });
const FIRST_LEVEL_ROUNDS = 5;

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(10_000);
  const button = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      errors.push(response.status() + ' ' + response.url());
    }
  });
  await page.goto(server.resolvedUrls!.local[0]);
  await button('Зарегистрироваться');
  const credentials = ['Анна', 'test@example.org', 'integration-test'];
  for (const [index, value] of credentials.entries()) {
    await page.locator('.account__input').nth(index).fill(value);
  }
  await button('Создать профиль');
  await page.waitForSelector('.hero,.app__status[role=alert]');
  assert.equal(await page.locator('[role=alert]').count(), 0, await page.innerText('body'));
  await button('Игры');
  await page.locator('.card').filter({ hasText: 'Точный код' }).click();
  for (let round = 0; round < FIRST_LEVEL_ROUNDS; round++) {
    await page.waitForSelector('.game__option:enabled');
    await button(await page.innerText('.game__sample'));
  }
  await button('Моя статистика');
  await page.reload();
  await page.waitForSelector('.progress__row');
  assert.match(await page.innerText('.progress__row'), /Точный код.*100%/s);
  await button('Настройки');
  await button('Выйти из профиля');
  await page.locator('input[type=email]').fill(credentials[1]);
  await page.locator('input[type=password]').fill(credentials[2]);
  await button('Войти');
  await page.locator('.week__link').click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('.progress__delete').click();
  await page.waitForSelector('.progress__empty');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
