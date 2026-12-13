<template>
  <form
    class="account"
    @submit.prevent="submit">
    <h1 class="account__title">{{ register ? 'Регистрация' : 'Вход' }}</h1>
    <label
      v-if="register"
      class="account__label">
      Имя
      <input
        v-model="name"
        class="account__input"
        required
        :maxlength="MAX_NAME_LENGTH"
        pattern=".*\S.*"
      />
    </label>
    <label class="account__label">
      Почта
      <input
        v-model="email"
        class="account__input"
        type="email"
        required
      />
    </label>
    <label class="account__label">
      Пароль
      <input
        v-model="password"
        class="account__input"
        type="password"
        :minlength="MIN_PASSWORD_LENGTH"
        :placeholder="`От ${MIN_PASSWORD_LENGTH} символов`"
        required
      />
    </label>
    <button
      class="app__button"
      :disabled="busy">
      {{ register ? 'Создать профиль' : 'Войти' }}
    </button>
    <button
      type="button"
      class="account__link"
      @click="$router.push(alternateRoute)">
      {{ register ? 'Уже есть профиль' : 'Зарегистрироваться' }}
    </button>
    <button
      v-if="MOCKS_ENABLED"
      type="button"
      class="account__link"
      @click="demo">
      Демо-профиль
    </button>
  </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import { AUTH_API, MAX_NAME_LENGTH, MOCKS_ENABLED, useSession } from '@/shared';

type Emits = { success: [] };

const MIN_PASSWORD_LENGTH = 8;

const { register } = defineProps<{ register: boolean }>();

const emit = defineEmits<Emits>();

const route = useRoute();
const { request, busy } = useSession();

const name = ref('');
const email = ref('');
const password = ref('');

const alternateRoute = computed(() => ({
  name: register ? 'login' : 'register',
  query: route.query,
}));

async function submit() {
  const credentials = { email: email.value, password: password.value };
  const success = register
    ? await request(AUTH_API.register, { ...credentials, name: name.value })
    : await request(AUTH_API.login, credentials);
  if (success) {
    emit('success');
  }
}

async function demo() {
  if (await request(AUTH_API.demo)) {
    emit('success');
  }
}
</script>

<style scoped lang="scss">
@use '../account';
</style>
