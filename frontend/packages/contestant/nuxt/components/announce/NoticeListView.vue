<script setup lang="ts">
import MarkdownContent from "@ictsc/ui/components/MarkdownContent.vue";
import RequestState from "@ictsc/ui/components/RequestState.vue";
import PagePath from "~/components/PagePath.vue";
import type { Notice } from "~/features/models";
import { timeText } from "~/features/schedule/clock";

defineProps<{
  notices?: Notice[];
  readSlugs: readonly string[];
  now: number;
  pending?: boolean;
  error?: unknown;
}>();
defineEmits<{ toggleRead: [slug: string]; markAllRead: []; retry: [] }>();
</script>
<template>
  <div class="list notice-list">
    <PagePath group="お知らせ">
      <button
        v-if="notices?.some((n) => !readSlugs.includes(n.slug))"
        type="button"
        class="bar-link mark-all-read"
        @click="$emit('markAllRead')"
      >
        すべて既読にする
      </button>
    </PagePath>
    <RequestState :error="error" :pending="pending" @retry="$emit('retry')"
      ><article
        v-for="n in notices"
        :key="n.slug"
        class="list-row notice-entry"
        :class="{ 'is-unread': !readSlugs.includes(n.slug) }"
      >
        <span class="unread-mark"
          ><span v-if="!readSlugs.includes(n.slug)" class="visually-hidden"
            >未読</span
          ></span
        >
        <div>
          <h2>
            <NuxtLink :to="`/announces/${n.slug}`">{{ n.title }}</NuxtLink>
          </h2>
          <MarkdownContent :source="n.markdown" /><button
            type="button"
            class="button-text"
            @click="$emit('toggleRead', n.slug)"
          >
            {{ readSlugs.includes(n.slug) ? "未読に戻す" : "既読にする" }}
          </button>
        </div>
        <time :datetime="n.effectiveFrom">{{
          timeText(Date.parse(n.effectiveFrom), now)
        }}</time>
      </article>
      <p v-if="!notices?.length" class="list-empty">
        現在お知らせはありません。
      </p></RequestState
    >
  </div>
</template>
<style scoped>
.notice-entry {
  grid-template-columns: 24px minmax(0, 1fr) auto;
  padding-bottom: calc(8px - 1px);
}
h2 {
  margin: 0;
  font-size: inherit;
  font-weight: 600;
  line-height: inherit;
}
.is-unread h2 {
  font-weight: 700;
}
h2 a:hover,
h2 a:focus-visible {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.notice-entry time {
  padding-left: 16px;
  color: var(--muted);
}
.notice-entry :deep(.markdown) {
  --md-line: var(--leading-body);
  margin-top: 8px;
}
.notice-entry :deep(.markdown > :first-child) {
  margin-top: 0;
}
.notice-entry :deep(.markdown > :last-child) {
  margin-bottom: 0;
}
</style>
