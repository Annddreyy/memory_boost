<template>
  <AuthForm
    :register="$route.name === 'register'"
    @success="signedIn"
  />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';

import { AuthForm } from '@/components/auth';

const route = useRoute();
const router = useRouter();

function signedIn() {
  const target = route.query.redirect;
  router.replace(typeof target === 'string' && /^\/(?!\/)/.test(target) ? target : '/');
}
</script>
