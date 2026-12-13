<template>
  <section class="achievements">
    <h1 class="achievements__title">Достижения</h1>
    <BadgeList :history="profile.history"
    />
  </section>
</template>

<script setup lang="ts">
import { BadgeList } from '@/components/achievements';
import { useSession } from '@/shared';

const { profile } = useSession();
</script>
