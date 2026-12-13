import { computed, ref } from 'vue';

import type { Profile } from '@/shared/types';

const user = ref<Profile | null>();
const busy = ref(false);
const error = ref('');
const profile = computed(() => {
  if (!user.value) {
    throw new Error('Войдите в профиль');
  }
  return user.value;
});
async function request<Args extends unknown[]>(
  method: (...args: Args) => Promise<Profile | null>,
  ...args: Args
) {
  if (busy.value) {
    return false;
  }
  busy.value = true;
  error.value = '';
  let nextProfile: Profile | null;
  try {
    nextProfile = await method(...args);
  } catch (e) {
    error.value =
      e instanceof Error && /[а-я]/i.test(e.message)
        ? e.message
        : 'Не удалось получить данные. Проверьте соединение и повторите попытку.';
    return false;
  } finally {
    busy.value = false;
  }
  user.value = nextProfile;
  return true;
}
export function useSession() {
  return { user, profile, busy, error, request };
}
