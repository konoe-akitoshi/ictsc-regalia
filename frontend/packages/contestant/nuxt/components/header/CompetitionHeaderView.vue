<script setup lang="ts">
import { computed } from "vue";
import BrandLogo from "@ictsc/ui/components/BrandLogo.vue";
import UiIcon from "@ictsc/ui/components/UiIcon.vue";
import type { WebPushState } from "~/composables/useWebPush";
import type { Notice } from "~/features/models";
import type { ContestClock, ContestEvent } from "~/features/schedule/clock";
import HeaderClock from "./HeaderClock.vue";
import HeaderNotices from "./HeaderNotices.vue";
import HeaderSettings from "~/components/header/HeaderSettings.vue";
import HeaderTools from "~/components/header/HeaderTools.vue";

/**
 * The same bar on every page: where to go on the left, the time in the
 * middle, what arrives and the settings on the right.
 */
const props = defineProps<{
  clock: ContestClock;
  events: ContestEvent[];
  now: number;
  notices: Notice[];
  unreadSlugs: readonly string[];
  push: WebPushState;
  /** The own team's rank; left out while results are hidden. */
  ownRank?: number;
  teamName?: string;
  signingOut?: boolean;
  signOutError?: string;
  /** The current path: marks the menu and closes what is open. */
  routeKey: string;
}>();
defineEmits<{
  markAllRead: [];
  enablePush: [];
  disablePush: [];
  signOut: [];
}>();

const menu = [
  { to: "/problems", label: "問題", icon: "problems", also: ["/activity"] },
  { to: "/ranking", label: "順位表", icon: "ranking", also: [] },
  { to: "/guide", label: "大会案内", icon: "guide", also: [] },
] as const;
const current = computed(
  () =>
    menu.find(({ to, also }) =>
      [to, ...also].some((path) => props.routeKey.startsWith(path)),
    )?.to,
);
</script>
<template>
  <header class="competition-header">
    <div class="header-bar">
      <NuxtLink
        class="brand"
        to="/problems"
        aria-label="ICTSC 2026 REGALIA ホーム"
      >
        <BrandLogo />
      </NuxtLink>
      <nav class="header-menu" aria-label="メインメニュー">
        <NuxtLink
          v-for="item in menu"
          :key="item.to"
          class="bar-link"
          :class="{ 'is-current': item.to === current }"
          :to="item.to"
          ><UiIcon :name="item.icon" /><span>{{ item.label }}</span
          ><small v-if="item.to === '/ranking' && ownRank" class="header-rank"
            ><span class="visually-hidden">自チームは</span
            >{{ ownRank }}位</small
          ></NuxtLink
        >
      </nav>
      <HeaderClock :clock="clock" :events="events" :route-key="routeKey" />
      <HeaderTools>
        <HeaderNotices
          :notices="notices"
          :unread-slugs="unreadSlugs"
          :now="now"
          :push="push"
          :route-key="routeKey"
          @mark-all-read="$emit('markAllRead')"
          @enable-push="$emit('enablePush')"
          @disable-push="$emit('disablePush')"
        />
        <HeaderSettings
          :team-name="teamName"
          :signing-out="signingOut"
          :sign-out-error="signOutError"
          :route-key="routeKey"
          @sign-out="$emit('signOut')"
        />
      </HeaderTools>
    </div>
  </header>
</template>
<style scoped>
.competition-header {
  position: sticky;
  z-index: 50;
  top: 0;
  border-bottom: 1px solid var(--line-light);
  background: var(--paper);
  font-family: var(--sans-id);
}
/* The rule takes the last pixel of the bar, so the bar stays on the module. */
.header-bar {
  display: grid;
  /* The clock is in the middle for as long as the menu and the tools leave it
     room; it never lies over them. */
  grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr);
  grid-template-areas: "menu clock tools";
  align-items: center;
  width: min(100%, var(--page-max-width));
  height: calc(var(--header-height) + var(--header-menu-height) - 1px);
  margin: 0 auto;
  padding: 0 var(--page-gutter);
}
.brand {
  grid-area: menu;
  justify-self: start;
}
.header-menu {
  grid-area: menu;
  display: flex;
  margin-left: calc(128px + 16px);
  white-space: nowrap;
}
.bar-link {
  height: var(--header-height);
  padding: 0 8px;
  color: var(--muted);
  font-weight: 500;
}
.bar-link:hover {
  color: var(--ink);
}
.bar-link.is-current {
  color: var(--ink);
  font-weight: 700;
}
.header-rank {
  color: var(--muted);
  font-weight: 500;
}
.competition-clock {
  grid-area: clock;
}
.header-tools {
  grid-area: tools;
}
/* Below the frame's full width. */
@media (max-width: 1183px) {
  .bar-link .ui-icon {
    display: none;
  }
}
/* The menu moves to a line of its own, its three places spread evenly. */
@media (max-width: 1000px) {
  .header-bar {
    grid-template-rows: var(--header-height) minmax(0, 1fr);
    grid-template-areas:
      "brand clock tools"
      "menu menu menu";
  }
  .brand {
    grid-area: brand;
  }
  .header-menu {
    justify-content: space-around;
    margin: 0 calc(-1 * var(--page-gutter));
  }
  .bar-link {
    height: calc(var(--header-menu-height) - 1px);
    padding: 0 12px;
  }
  .bar-link .ui-icon {
    display: block;
  }
}
@media (max-width: 760px) {
  .brand :deep(.brand-logo) {
    width: 88px;
  }
}
@media (max-width: 374px) {
  .brand :deep(.brand-logo) {
    width: 72px;
  }
  .bar-link {
    padding: 0 4px;
  }
}
</style>
