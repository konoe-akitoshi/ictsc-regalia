<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

/**
 * One problem, or one answer to it, as a row: which problem, a time, and the
 * score with what it is out of, lined up at the slash down the whole list.
 */
defineProps<{
  to: RouteLocationRaw;
  code: string;
  title: string;
  /** Tells rows of the same problem apart, as in "#2". */
  mark?: string;
  /** What it is about; on a wide screen it stands between title and numbers. */
  category: string;
  /** When it can be answered again, or when it was answered. */
  time?: string;
  /** Left out while there is none to show; `state` says why. */
  score?: number;
  state?: string;
  maxScore: number;
  /** Outside the time answers are accepted in. */
  closed?: boolean;
}>();
</script>
<template>
  <NuxtLink
    class="list-row problem-row"
    :class="{ 'is-answer-closed': closed }"
    :to="to"
    ><span class="problem-id">{{ code }}</span
    ><span class="problem-title"
      >{{ title }}<small v-if="mark">{{ mark }}</small
      ><span v-if="closed" class="visually-hidden">（受付時間外）</span></span
    ><span class="problem-category">{{ category }}</span
    ><span class="problem-wait">{{ time }}</span
    ><span class="problem-score"
      ><b v-if="score != null">{{ score }}</b
      ><small v-else-if="state">{{ state }}</small
      ><template v-else
        ><span aria-hidden="true">–</span
        ><span class="visually-hidden">未回答</span></template
      ></span
    ><span class="problem-max">/ {{ maxScore }}</span></NuxtLink
  >
</template>
<style>
/* Shared with the heading above the rows, which has the same columns. */
.problem-row {
  grid-template-columns: 72px minmax(0, 1fr) 96px 80px 56px;
}
.problem-row :is(.problem-wait, .problem-score) {
  text-align: right;
  white-space: nowrap;
}
.problem-row .problem-score-heading {
  grid-column: 4 / -1;
  text-align: right;
}
.problem-category {
  overflow: hidden;
  padding-left: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* Asked of the list, not the screen: two lists side by side are each narrow. */
@container list (min-width: 900px) {
  .problem-row {
    grid-template-columns: 72px minmax(0, 3fr) minmax(0, 2fr) 96px 80px 56px;
  }
  .problem-row .problem-score-heading {
    grid-column: 5 / -1;
  }
}
@container list (max-width: 899.98px) {
  .problem-category {
    display: none;
  }
}
@media (max-width: 760px) {
  .problem-row {
    grid-template-columns: minmax(0, 1fr) 96px 80px 56px;
  }
  .problem-row .problem-score-heading {
    grid-column: 3 / -1;
  }
}
</style>
<style scoped>
.problem-id,
.problem-category,
.problem-wait,
.problem-max,
.problem-score,
.problem-title small {
  color: var(--muted);
}
.problem-title {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.problem-title small {
  margin-left: 8px;
  font-weight: 400;
}
.is-answer-closed .problem-title {
  color: var(--muted);
  font-weight: 500;
}
.problem-score b {
  color: var(--ink);
  font-weight: 700;
}
.problem-max {
  padding-left: 8px;
  white-space: nowrap;
}
/* A phone gives the title a line to itself instead of squeezing the row. */
@media (max-width: 760px) {
  .problem-title {
    grid-row: 1;
    grid-column: 1 / -1;
  }
}
</style>
