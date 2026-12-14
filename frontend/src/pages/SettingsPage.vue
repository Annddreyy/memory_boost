<template>
  <SettingsForm @logout="logout"
  />
  <section class="account options">
    <details name="options">
      <summary>Помощь</summary>
      <h3>Как установить приложение?</h3>
      <p>
        Откройте сайт по HTTPS. В меню Chrome или Edge выберите «Установить приложение» или
        «Добавить на главный экран». На iPhone откройте Safari → «Поделиться» → «На экран Домой».
        Если пункта нет, пользуйтесь сайтом в браузере.
      </p>
      <h3>Где хранятся данные?</h3>
      <p v-if="MOCKS_ENABLED">
        В этом режиме профили, результаты и сообщения хранятся только в этом браузере. Очистка
        данных сайта удалит их. Сообщения разработчикам не передаются.
      </p>
      <p v-else>
        Профиль, результаты, награды и обращения хранятся на сервере в PostgreSQL. Пароль хранится в
        виде хеша. Браузер использует cookie для входа. Для сохранения результатов нужен интернет.
      </p>
      <h3>Как получить достижение?</h3>
      <p>
        Условия указаны в разделе «Достижения». В категориях «Память», «Внимание» и «Логика»
        учитываются только игры выбранной категории. Удаление результата меняет прогресс.
      </p>
      <form
        @submit.prevent="report"
        @input="reported = false">
        <label>
          Сообщить об ошибке
          <textarea
            v-model.trim="message"
            class="account__input"
            required
            maxlength="2000"
            rows="5"
            placeholder="Что вы сделали и что произошло? Не указывайте пароли."
          />
        </label>
        <button
          class="app__button"
          :disabled="busy || !message">
          {{ MOCKS_ENABLED ? 'Сохранить в браузере' : 'Отправить сообщение' }}
        </button>
        <span
          v-if="reported"
          role="status">
          {{ MOCKS_ENABLED ? 'Сохранено в браузере' : 'Сообщение отправлено' }}
        </span>
      </form>
    </details>
    <p v-if="!profile.email">В демопрофиле смена пароля и удаление аккаунта недоступны.</p>
    <template v-else>
      <details name="options">
        <summary>Смена пароля</summary>
        <form
          @submit.prevent="change"
          @input="changed = false">
          <label>
            Текущий пароль
            <input
              v-model="current"
              class="account__input"
              type="password"
              autocomplete="current-password"
              required
              maxlength="128"
            />
          </label>
          <label>
            Новый пароль (8–128 символов)
            <input
              v-model="next"
              class="account__input"
              type="password"
              autocomplete="new-password"
              required
              minlength="8"
              maxlength="128"
            />
          </label>
          <label>
            Повторите новый пароль
            <input
              v-model="repeat"
              class="account__input"
              type="password"
              autocomplete="new-password"
              required
              maxlength="128"
            />
          </label>
          <span v-if="repeat && repeat !== next">Пароли не совпадают</span>
          <span v-if="next && next === current">Выберите другой пароль</span>
          <button
            class="app__button"
            :disabled="busy || next !== repeat || current === next">
            Изменить пароль
          </button>
          <span
            v-if="changed"
            role="status">
            Пароль изменён
          </span>
        </form>
      </details>
      <details name="options">
        <summary class="danger">Удаление аккаунта</summary>
        <form @submit.prevent="remove">
          <p>
            Профиль {{ profile.email }}, результаты, награды и сообщения об ошибках будут удалены
            без возможности восстановления.
          </p>
          <label>
            Пароль для удаления
            <input
              v-model="confirmation"
              class="account__input"
              type="password"
              autocomplete="current-password"
              required
              maxlength="128"
            />
          </label>
          <label>
            <input
              v-model="confirmed"
              class="account__check"
              type="checkbox"
              required
            />
            Подтверждаю удаление аккаунта
          </label>
          <button
            class="app__button delete"
            :disabled="busy || !confirmed || !confirmation">
            Удалить аккаунт навсегда
          </button>
        </form>
      </details>
    </template>
    <span v-if="error">{{ error }}</span>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { SettingsForm } from '@/components/settings';
import { AUTH_API, MOCKS_ENABLED, useSession } from '@/shared';

const router = useRouter();
const { request, profile, busy, error } = useSession();
const message = ref(''),
  current = ref(''),
  next = ref(''),
  repeat = ref(''),
  confirmation = ref('');
const reported = ref(false),
  changed = ref(false),
  confirmed = ref(false);

async function report() {
  reported.value = await request(AUTH_API.report, message.value);
  if (reported.value) {
    message.value = '';
  }
}
async function change() {
  if (next.value !== repeat.value || next.value === current.value) {
    return;
  }
  changed.value = await request(AUTH_API.changePassword, current.value, next.value);
  if (changed.value) {
    current.value = next.value = repeat.value = confirmation.value = '';
    confirmed.value = false;
  }
}
async function remove() {
  if (confirmed.value && (await request(AUTH_API.deleteAccount, confirmation.value))) {
    await router.replace({ name: 'login' });
  }
}

async function logout() {
  if (await request(AUTH_API.logout)) {
    await router.replace({ name: 'login' });
  }
}
</script>

<style scoped lang="scss">
@use '../components/account';

.options {
  margin-top: 16px;

  overflow-wrap: anywhere;
}

summary {
  font-weight: 800;

  cursor: pointer;
}

form {
  display: grid;

  gap: 16px;

  margin-top: 16px;
}

textarea {
  font: inherit;
  color: inherit;

  resize: vertical;
}

.danger {
  color: var(--accent);
}

.options .app__button.delete {
  background: #a32c24;
}
</style>
