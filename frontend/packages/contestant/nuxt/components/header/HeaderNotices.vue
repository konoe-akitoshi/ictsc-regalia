<script setup lang="ts">
import { computed } from "vue";
import UiIcon from "@ictsc/ui/components/UiIcon.vue";
import PopoverMenu from "~/components/PopoverMenu.vue";
import type { WebPushState } from "~/composables/useWebPush";
import type { Notice } from "~/features/models";
import { timeText } from "~/features/schedule/clock";

const props = defineProps<{
  notices: Notice[];
  unreadSlugs: readonly string[];
  now: number;
  push: WebPushState;
  routeKey?: string;
}>();
defineEmits<{ markAllRead: []; enablePush: []; disablePush: [] }>();

/** The newest few; the rest are on the notices' own page. */
const shown = computed(() =>
  [...props.notices]
    .sort((a, b) => Date.parse(b.effectiveFrom) - Date.parse(a.effectiveFrom))
    .slice(0, 5),
);
const pushNote = computed(() => {
  const { push } = props;
  if (push.error)
    return push.error instanceof Error
      ? push.error.message
      : String(push.error);
  if (push.status === "subscribed") return "画面を見ていないときも受け取る";
  if (!push.supported) return "このブラウザでは使えません";
  if (push.denied) return "ブラウザの設定で止められています";
  if (push.serverEnabled === false) return "運営側の準備ができていません";
  if (push.status === "unconfirmed")
    return "登録を確かめられません。もう一度入れてください";
  return "画面を見ていないときも受け取る";
});
const pushDisabled = computed(
  () =>
    props.push.busy ||
    (props.push.status !== "subscribed" &&
      (!props.push.supported ||
        props.push.denied ||
        !props.push.serverEnabled)),
);
</script>
<template>
  <PopoverMenu
    class="header-notices"
    align="end"
    :route-key="routeKey"
    :label="
      unreadSlugs.length ? `お知らせ、未読${unreadSlugs.length}件` : 'お知らせ'
    "
  >
    <template #trigger
      ><UiIcon name="bell" /><span
        v-if="unreadSlugs.length"
        class="notice-count"
        aria-hidden="true"
        >{{ unreadSlugs.length }}</span
      ></template
    >
    <section class="popover-section">
      <h2 class="popover-heading">
        お知らせ<button
          v-if="unreadSlugs.length"
          type="button"
          @click="$emit('markAllRead')"
        >
          すべて既読にする
        </button>
      </h2>
      <NuxtLink
        v-for="notice in shown"
        :key="notice.slug"
        class="popover-row notice-row"
        :class="{ 'is-unread': unreadSlugs.includes(notice.slug) }"
        :to="`/announces/${notice.slug}`"
        ><span class="unread-mark"
          ><span
            v-if="unreadSlugs.includes(notice.slug)"
            class="visually-hidden"
            >未読</span
          ></span
        ><span>{{ notice.title }}</span
        ><small>{{
          timeText(Date.parse(notice.effectiveFrom), now)
        }}</small></NuxtLink
      >
      <p v-if="!notices.length" class="popover-row notice-empty">
        まだお知らせはありません
      </p>
      <NuxtLink v-else class="popover-row notice-all" to="/announces"
        >お知らせをすべて読む</NuxtLink
      >
    </section>
    <section class="popover-section">
      <button
        type="button"
        class="popover-row"
        role="switch"
        :aria-checked="push.status === 'subscribed'"
        :disabled="pushDisabled"
        @click="
          push.status === 'subscribed'
            ? $emit('disablePush')
            : $emit('enablePush')
        "
      >
        <UiIcon name="bell" /><span class="push-text"
          >ブラウザの通知<small :role="push.error ? 'alert' : undefined">{{
            pushNote
          }}</small></span
        ><span class="switch" aria-hidden="true" />
      </button>
      <button
        v-if="push.status === 'unconfirmed'"
        type="button"
        class="popover-row notice-all"
        :disabled="push.busy"
        @click="$emit('disablePush')"
      >
        通知の登録を取り消す
      </button>
    </section>
  </PopoverMenu>
</template>
<style scoped>
.header-notices {
  --popover-width: 360px;
}
.notice-count {
  position: absolute;
  top: 8px;
  left: calc(50% + 2px);
  min-width: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: var(--hot);
  color: var(--on-hot);
  font-size: var(--type-caption);
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}
.popover-heading button {
  padding: 8px 0;
  border: 0;
  background: none;
  color: var(--ink);
  cursor: pointer;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.is-unread {
  font-weight: 700;
}
.notice-all,
.notice-empty {
  display: block;
  margin: 0;
  padding-left: 48px;
}
.notice-all {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.push-text {
  display: grid;
}
.switch {
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 2px solid var(--muted);
  border-radius: 10px;
}
.switch::before {
  content: "";
  display: block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--muted);
}
[aria-checked="true"] .switch {
  border-color: var(--go);
  background: var(--go);
}
[aria-checked="true"] .switch::before {
  margin-left: 16px;
  background: var(--on-go);
}
</style>
