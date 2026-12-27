<script setup lang="ts">
import { computed } from "vue";
import RequestState from "@ictsc/ui/components/RequestState.vue";
import type { ScheduleEntry } from "~/features/models";
import { dayOf, sectionTitle } from "~/features/schedule/sections";
import {
  scheduleEntryState,
  scheduleEntryStateLabels,
  sortedScheduleEntries,
} from "~/features/schedule/entries";

const props = defineProps<{
  entries?: ScheduleEntry[];
  now: number;
  pending?: boolean;
  error?: unknown;
}>();
defineEmits<{ retry: [] }>();

const rows = computed(() =>
  sortedScheduleEntries(props.entries ?? []).map((entry) => ({
    entry,
    title: sectionTitle(entry, props.entries ?? []),
    state: scheduleEntryState(entry, props.now),
    sameDay:
      dayOf(Date.parse(entry.startAt)) === dayOf(Date.parse(entry.endAt)),
  })),
);
const text = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", ...options });
const date = (iso: string) =>
  text(iso, { month: "numeric", day: "numeric", weekday: "short" });
const time = (iso: string) => text(iso, { hour: "numeric", minute: "2-digit" });
</script>
<template>
  <RequestState :error="error" :pending="pending" @retry="$emit('retry')"
    ><section class="list schedule-list">
      <div v-if="rows.length" class="list-row list-heading">
        <span>枠</span><span>日時（日本時間）</span><span>状態</span>
      </div>
      <div
        v-for="{ entry, title, state, sameDay } in rows"
        :key="entry.name"
        class="list-row"
        :class="[`is-${state}`, { 'is-picked': state === 'running' }]"
      >
        <strong>{{ title }}</strong
        ><span class="schedule-time"
          ><time :datetime="entry.startAt"
            >{{ date(entry.startAt) }} {{ time(entry.startAt) }}</time
          >〜<time :datetime="entry.endAt"
            ><template v-if="!sameDay">{{ date(entry.endAt) }} </template
            >{{ time(entry.endAt) }}</time
          ></span
        ><small>{{ scheduleEntryStateLabels[state] }}</small>
      </div>
      <p v-if="!rows.length" class="list-empty">
        スケジュールはまだ公開されていません。
      </p>
    </section></RequestState
  >
</template>
<style scoped>
.list-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.schedule-time time {
  white-space: nowrap;
}
.is-ended {
  color: var(--muted);
}
@media (max-width: 760px) {
  .list-row {
    grid-template-columns: 96px minmax(0, 1fr) auto;
  }
}
</style>
