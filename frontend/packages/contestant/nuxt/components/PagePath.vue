<script setup lang="ts">
import { computed } from "vue";
import UiIcon from "@ictsc/ui/components/UiIcon.vue";
import PopoverMenu from "~/components/PopoverMenu.vue";

/**
 * Where a page is, like a folder: the group it belongs to and its own name.
 * The group leads back up, the name opens its neighbors.
 */
const props = withDefaults(
  defineProps<{
    group: string;
    /** The group's own page; left out when it has none. */
    groupTo?: string;
    /** This page's name; left out on the group's own page. */
    name?: string;
    /** Path of this page, to mark it among its neighbors. */
    current?: string;
    items?: { to: string; label: string; code?: string }[];
    /** The path is the page's heading; false when the page has its own. */
    heading?: boolean;
  }>(),
  { heading: true },
);
const tag = computed(() => (props.heading ? "h1" : "span"));
</script>
<template>
  <div class="page-path">
    <component :is="tag" v-if="!name" class="path-name">{{ group }}</component>
    <template v-else>
      <NuxtLink v-if="groupTo" class="bar-link path-group" :to="groupTo">{{
        group
      }}</NuxtLink>
      <span v-else class="path-group">{{ group }}</span>
      <span class="path-slash" aria-hidden="true">/</span>
      <PopoverMenu v-if="items" class="path-switcher" :route-key="current">
        <template #trigger
          ><component :is="tag" class="path-name"
            ><span class="visually-hidden">いまのページ </span
            >{{ name }}</component
          ><UiIcon name="chevron-down"
        /></template>
        <nav class="popover-section" :aria-label="`${group}を切り替える`">
          <NuxtLink
            v-for="item in items"
            :key="item.to"
            class="popover-row"
            :class="{ 'has-code': item.code }"
            :to="item.to"
            :aria-current="item.to === current ? 'page' : undefined"
            ><small v-if="item.code">{{ item.code }}</small
            ><span>{{ item.label }}</span></NuxtLink
          >
        </nav>
      </PopoverMenu>
      <component :is="tag" v-else class="path-name">{{ name }}</component>
    </template>
    <div v-if="$slots.default" class="path-tools"><slot /></div>
  </div>
</template>
<style scoped>
.page-path {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  min-height: 40px;
  padding: 32px 0 24px;
  box-sizing: content-box;
  font-family: var(--sans-id);
  font-size: var(--type-lead);
  line-height: var(--leading-lead);
}
.path-name {
  margin: 0;
  font-size: inherit;
  font-weight: 700;
  line-height: inherit;
}
.path-group {
  flex: none;
  color: var(--muted);
  font-weight: 500;
}
.path-group.bar-link {
  height: 40px;
  margin-left: -8px;
  padding: 0 8px;
}
.path-group.bar-link:hover {
  color: var(--ink);
}
.path-slash {
  margin: 0 4px;
  color: var(--line-light);
}
span.path-group + .path-slash {
  margin-left: 12px;
}
.path-switcher {
  --popover-width: 360px;
}
.path-switcher :deep(.popover-trigger) {
  height: 40px;
  padding: 0 8px;
}
.path-slash + .path-name {
  padding: 0 8px;
}
.popover-row {
  display: block;
  font-size: var(--type-body);
  line-height: var(--leading-body);
}
.popover-row.has-code {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  align-items: baseline;
}
.path-tools {
  display: flex;
  margin-left: auto;
  font-size: var(--type-body);
}
.path-tools :deep(:is(.bar-link, .popover-trigger)) {
  height: 40px;
  padding: 0 8px;
  color: var(--muted);
  font-weight: 500;
}
.path-tools :deep(:is(.bar-link, .popover-trigger):hover) {
  color: var(--ink);
}
@media (max-width: 760px) {
  .page-path {
    padding: 16px 0;
  }
  /* The panel is as wide as the page, so it starts at the page's edge. */
  .path-switcher {
    position: static;
  }
  .path-switcher :deep(.popover-panel) {
    top: calc(16px + 40px);
  }
}
</style>
