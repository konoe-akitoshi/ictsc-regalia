<script setup lang="ts">
import NoticeListView from "~/components/announce/NoticeListView.vue";
import { api } from "@ictsc/api";
import { fetchNotices } from "~/features/announce";
import { useReadAnnouncements } from "~/features/announce-read-status";
const now = useClock();
const { isRead, markAsRead, markAsUnread, markAllAsRead } =
  useReadAnnouncements();
const readSlugs = computed(() =>
  (data.value ?? []).filter((n) => isRead(n.slug)).map((n) => n.slug),
);
function toggleRead(slug: string) {
  if (isRead(slug)) markAsUnread(slug);
  else markAsRead(slug);
}
useHead({ title: "お知らせ" });
const { data, error, pending, refresh } = await useAsyncData("notices", () =>
  fetchNotices(api),
);
</script>
<template>
  <main>
    <NoticeListView
      :notices="data ?? undefined"
      :read-slugs="readSlugs"
      :now="now"
      :pending="pending"
      :error="error"
      @toggle-read="toggleRead"
      @mark-all-read="markAllAsRead(data ?? [])"
      @retry="refresh"
    />
  </main>
</template>
