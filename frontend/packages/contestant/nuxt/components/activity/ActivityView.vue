<script setup lang="ts">
import RequestState from "@ictsc/ui/components/RequestState.vue";
import ProblemRow from "~/components/ProblemRow.vue";
import type { ActivityEntry } from "~/features/activity";
import { timeText } from "~/features/schedule/clock";

defineProps<{
  entries?: ActivityEntry[];
  now: number;
  /** Results stay hidden until the final reveal (secondary qualifier mode). */
  resultsHidden?: boolean;
  pending?: boolean;
  error?: unknown;
}>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <RequestState :error="error" :pending="pending" @retry="$emit('retry')"
    ><section class="list activity-list">
      <div v-if="entries?.length" class="list-row list-heading problem-row">
        <span class="activity-problem">問題</span
        ><span class="problem-category">カテゴリ</span
        ><span class="problem-wait">提出</span
        ><span class="problem-score-heading">得点</span>
      </div>
      <ProblemRow
        v-for="a in entries"
        :key="`${a.problemCode}:${a.answerId}`"
        :to="{
          path: `/problems/${a.problemCode}`,
          query: { answer: String(a.answerId) },
          hash: '#answer-history',
        }"
        :aria-label="`${a.problemCode}の回答 #${a.answerId} を見る`"
        :code="a.problemCode"
        :title="a.problemTitle"
        :category="a.category"
        :mark="`#${a.answerId}`"
        :time="timeText(Date.parse(a.submittedAt), now)"
        :score="a.score?.score"
        :state="resultsHidden ? '提出済み' : '採点中'"
        :max-score="a.maxScore"
      />
      <p v-if="!entries?.length" class="list-empty">提出はありません。</p>
    </section></RequestState
  >
</template>
<style scoped>
.activity-problem {
  grid-column: 1 / span 2;
}
@media (max-width: 760px) {
  .activity-problem {
    grid-column: 1;
  }
}
</style>
