<template>
  <canvas
    ref="canvas"
    class="game__canvas"
    :width="CANVAS_WIDTH"
    :height="CANVAS_HEIGHT"
  />
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue';

const CANVAS_WIDTH = 240;
const CANVAS_HEIGHT = 120;
const LABEL_OFFSET_Y = 4;
const LABEL_PADDING = 5;

const { label } = defineProps<{ label: string }>();

const canvas = ref<HTMLCanvasElement>();

watchEffect(() => {
  const ctx = canvas.value?.getContext('2d');
  if (!ctx) {
    return;
  }
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#292638';
  ctx.font = 'bold 65px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    label,
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT / 2 + LABEL_OFFSET_Y,
    CANVAS_WIDTH - LABEL_PADDING * 2,
  );
});
</script>

<style scoped lang="scss">
.game__canvas {
  display: block;
  width: 100%;
  max-height: 100px;

  object-fit: contain;
}
</style>
