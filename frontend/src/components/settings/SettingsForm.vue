<template>
  <form
    class="account"
    @submit.prevent="submit"
    @input="saved = false">
    <h1 class="account__title">Настройки</h1>
    <label class="account__label">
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
      <input
        v-model="dark"
        class="account__check"
        type="checkbox"
      />
      Тёмная тема
    </label>
    <label class="account__label">
      <input
        v-model="notify"
        class="account__check"
        type="checkbox"
      />
      Напоминание на главной
    </label>
    <button
      class="app__button"
      :disabled="busy">
      {{ saved ? 'Сохранено' : 'Сохранить' }}
    </button>
    <button
      type="button"
      class="account__link"
      @click="emit('logout')">
      Выйти из профиля
    </button>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { MAX_NAME_LENGTH, PROFILE_API, useSession } from '@/shared';

type Emits = { logout: [] };

const emit = defineEmits<Emits>();

const { profile, busy, request } = useSession();

const name = ref(profile.value.name);
const dark = ref(!!profile.value.dark);
const notify = ref(!!profile.value.notify);
const saved = ref(false);

async function submit() {
  saved.value = await request(PROFILE_API.updateSettings, {
    name: name.value,
    dark: dark.value,
    notify: notify.value,
  });
}
</script>

<style scoped lang="scss">
@use '../account';
</style>
