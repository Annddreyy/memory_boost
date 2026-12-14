<template>
  <section class="achievements">
    <h1 class="achievements__title">Достижения</h1>
    <BadgeList :badges="profile.badges"
    />
  </section>
</template>

<script setup lang="ts">
import { BadgeList } from '@/components/achievements';
import { useSession } from '@/shared';

const { profile } = useSession();
</script>
