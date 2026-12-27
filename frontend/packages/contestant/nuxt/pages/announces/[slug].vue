<script setup lang="ts">
import { api } from "@ictsc/api";
import PagePath from "~/components/PagePath.vue";
import { timeText } from "~/features/schedule/clock";
import { fetchNotices } from "~/features/announce";
import { useReadAnnouncements } from "~/features/announce-read-status";
const { markAsRead } = useReadAnnouncements();
const route = useRoute();
const now = useClock();
const { data, error, pending, refresh } = await useAsyncData("notices", () =>
  fetchNotices(api),
);
const notice = computed(() =>
  data.value?.find((n) => n.slug === route.params.slug),
);
watch(
  notice,
  (value) => {
    if (value) markAsRead(value.slug);
  },
  { immediate: true },
);
useHead({ title: computed(() => notice.value?.title ?? "お知らせ") });
</script>
<template>
  <main>
    <RequestState :error="error" :pending="pending" @retry="refresh"
      ><template v-if="notice"
        ><PagePath
          group="お知らせ"
          group-to="/announces"
          :name="notice.title" />
        <p class="page-note">
          {{ timeText(Date.parse(notice.effectiveFrom), now) }}
        </p>
        <MarkdownContent :source="notice.markdown"
      /></template>
      <template v-else
        ><PagePath group="お知らせ" />
        <p class="list-empty">お知らせが見つかりません。</p></template
      ></RequestState
    >
  </main>
</template>
