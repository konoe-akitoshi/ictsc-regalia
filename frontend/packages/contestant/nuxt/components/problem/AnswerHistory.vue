<script setup lang="ts">
import MarkdownContent from "@ictsc/ui/components/MarkdownContent.vue";
import AttachmentList from "@ictsc/ui/components/AttachmentList.vue";
import type { AttachmentFile } from "@ictsc/ui/attachments";
import type { Answer } from "~/features/answer";
import { timeText } from "~/features/schedule/clock";

defineProps<{
  problemCode: string;
  answers: readonly Answer[];
  now: number;
  selectedAnswerNumber: number | null;
  /** Body of the answer chosen with `?answer=`; omitted when none is selected. */
  selectedAnswerBody?: string;
  /** Logs attached to the selected answer. */
  selectedAnswerAttachments?: AttachmentFile[];
  /** Results stay hidden until the final reveal (secondary qualifier mode). */
  resultsHidden?: boolean;
}>();
</script>
<template>
  <section
    id="answer-history"
    class="content-section"
    aria-labelledby="answer-history-heading"
  >
    <h2 id="answer-history-heading">提出履歴</h2>
    <p v-if="!answers.length" class="list-empty">提出はありません。</p>
    <NuxtLink
      v-for="a in answers"
      :key="a.id"
      class="list-row answer-row"
      :class="{ 'is-picked': selectedAnswerNumber === a.id }"
      :to="{
        path: `/problems/${problemCode}`,
        query: { answer: String(a.id) },
        hash: '#answer-history',
      }"
      :aria-label="`回答 #${a.id} の内容を確認する`"
      :aria-current="selectedAnswerNumber === a.id ? 'true' : undefined"
      ><strong>#{{ a.id }}</strong
      ><span>{{ timeText(Date.parse(a.submittedAt), now) }}</span
      ><b v-if="a.score">{{ a.score.score }}点</b
      ><small v-else>{{
        resultsHidden ? "提出済み" : "採点中"
      }}</small></NuxtLink
    >
    <div
      v-if="selectedAnswerBody != null"
      class="reading-copy"
      aria-live="polite"
    >
      <MarkdownContent
        :source="selectedAnswerBody"
        block-external-images
        diagrams
      />
      <template v-if="selectedAnswerAttachments?.length">
        <h3 class="answer-history-attachments">添付したログ</h3>
        <AttachmentList :attachments="selectedAnswerAttachments" />
      </template>
    </div>
  </section>
</template>
<style scoped>
.answer-row {
  grid-template-columns: 72px minmax(0, 1fr) auto;
}
.answer-history-attachments {
  margin: 24px 0 8px;
  font-family: var(--sans-id);
  font-size: var(--type-body);
  line-height: var(--leading-body);
}
</style>
