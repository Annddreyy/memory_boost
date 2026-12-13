<template>
  <GameSession
    v-if="game"
    :game
  />
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { GameSession } from '@/components/game';
import { findGame, useSession } from '@/shared';

const { profile } = useSession();
const route = useRoute();

const game = computed(() => findGame(profile.value.games, String(route.params.id)));
</script>
