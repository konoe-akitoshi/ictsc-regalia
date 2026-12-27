<script setup lang="ts">
import type { ScoreModel } from "~/features/models";

/** The problem's name and what it is worth. Its ID is in the path above. */
defineProps<{
  title: string;
  category: string;
  score?: ScoreModel;
  maxScore: number;
}>();
</script>
<template>
  <header class="problem-hero">
    <h1>{{ title }}</h1>
    <p>
      <span class="problem-points"
        ><b v-if="score">{{ score.score }}</b
        ><template v-if="score"> / </template>{{ maxScore }}点</span
      ><span>{{ category }}</span>
    </p>
  </header>
</template>
<style scoped>
.problem-hero {
  padding-bottom: 32px;
  font-family: var(--sans-id);
}
h1 {
  max-width: var(--span-8);
  margin: 0;
  font-size: var(--type-title);
  font-weight: 600;
  line-height: var(--leading-title);
  text-wrap: balance;
  overflow-wrap: anywhere;
}
p {
  display: flex;
  flex-wrap: wrap;
  column-gap: 16px;
  margin: 8px 0 0;
  color: var(--muted);
}
b {
  color: var(--ink);
}
.problem-points {
  font-variant-numeric: tabular-nums;
}
@media (max-width: 760px) {
  .problem-hero {
    padding-bottom: 24px;
  }
  h1 {
    font-size: var(--type-lead);
    line-height: var(--leading-lead);
  }
}
</style>
