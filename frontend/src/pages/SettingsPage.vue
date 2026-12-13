<template>
  <SettingsForm @logout="logout"
  />
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

import { SettingsForm } from '@/components/settings';
import { AUTH_API, useSession } from '@/shared';

const router = useRouter();
const { request } = useSession();

async function logout() {
  if (await request(AUTH_API.logout)) {
    await router.replace({ name: 'login' });
  }
}
</script>
