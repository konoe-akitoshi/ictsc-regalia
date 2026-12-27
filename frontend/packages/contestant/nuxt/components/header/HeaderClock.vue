<script setup lang="ts">
import { resolveComponent } from "vue";
import PopoverMenu from "~/components/PopoverMenu.vue";
import type { ContestClock, ContestEvent } from "~/features/schedule/clock";

/**
 * The time left, large enough to be in view without looking for it. The part
 * of the day stands before it like the row of a wheel, its neighbors fading
 * out above and below; pressing it tells what comes next.
 */
defineProps<{
  clock: ContestClock;
  events: ContestEvent[];
  routeKey?: string;
}>();
const NuxtLink = resolveComponent("NuxtLink");
</script>
<template>
  <PopoverMenu
    class="competition-clock"
    :class="{
      'is-idle': !clock.running,
      'is-last-call': clock.lastCall,
      'is-final': clock.finalMinute,
    }"
    align="center"
    :route-key="routeKey"
  >
    <template #trigger>
      <span class="clock-part"
        ><span aria-hidden="true">{{ clock.before }}</span
        ><b>{{ clock.name }}</b
        ><span aria-hidden="true">{{ clock.after }}</span></span
      >
      <time class="clock-left" role="timer">{{ clock.text }}</time>
      <!-- Days away there are no seconds; the date takes their line. -->
      <span class="clock-side"
        ><span v-if="clock.seconds" class="clock-seconds">{{
          clock.seconds
        }}</span
        ><span
          v-if="clock.until"
          class="clock-until"
          :class="{ 'is-stacked': !clock.seconds }"
          >〜&NoBreak;{{ clock.until }}</span
        ></span
      >
    </template>
    <div class="popover-section">
      <component
        :is="event.to ? NuxtLink : 'div'"
        v-for="event in events"
        :key="event.key"
        class="popover-row clock-event"
        :to="event.to"
        ><time>{{ event.time }}</time
        ><span
          >{{ event.what }} <small>{{ event.verb }}</small></span
        ><small>{{ event.wait }}</small></component
      >
      <p v-if="!events.length" class="popover-row clock-event">
        この先の予定はありません
      </p>
    </div>
  </PopoverMenu>
</template>
<style scoped>
.competition-clock {
  --popover-width: 400px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.competition-clock :deep(> .popover-trigger) {
  height: var(--header-height);
  gap: 12px;
  padding: 0 12px;
}
.clock-part {
  display: grid;
  grid-template-rows: repeat(3, 20px);
  align-content: center;
  justify-items: end;
  height: 100%;
  min-width: 48px;
  overflow: hidden;
  color: var(--muted);
  font-size: var(--type-caption);
  line-height: 20px;
  mask-image: linear-gradient(transparent, #000 40%, #000 60%, transparent);
}
.clock-part b {
  color: var(--ink);
  font-size: var(--type-body);
  font-weight: 700;
}
.clock-left {
  font-size: var(--type-display);
  font-weight: 600;
  line-height: var(--leading-display);
  letter-spacing: -0.03em;
}
.clock-side {
  display: grid;
  min-width: 56px;
  margin-left: -4px;
  color: var(--muted);
  font-size: var(--type-caption);
  line-height: var(--leading-caption);
}
.clock-seconds {
  color: var(--ink);
  font-size: var(--type-lead);
  font-weight: 600;
  line-height: 24px;
}
.clock-until.is-stacked {
  width: min-content;
  white-space: normal;
  word-break: keep-all;
}
.is-idle .clock-left,
.is-idle .clock-seconds {
  color: var(--muted);
}
.is-last-call .clock-left,
.is-last-call .clock-seconds {
  color: var(--hot);
}
.clock-event {
  grid-template-columns: minmax(48px, auto) minmax(0, 1fr) auto;
  margin: 0;
  white-space: normal;
}
p.clock-event {
  display: block;
}
/* A phone shows the part and the time left; the seconds only count when they
   are all that is left. */
@media (max-width: 760px) {
  .competition-clock :deep(> .popover-trigger) {
    gap: 8px;
    padding: 0 8px;
  }
  .clock-part {
    min-width: 32px;
  }
  .clock-left {
    font-size: var(--type-title);
    line-height: var(--leading-title);
  }
  .clock-until,
  .competition-clock:not(.is-final) .clock-side {
    display: none;
  }
  .clock-side {
    min-width: 0;
  }
}
</style>
