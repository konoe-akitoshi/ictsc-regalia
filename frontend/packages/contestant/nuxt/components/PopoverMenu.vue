<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

/**
 * Something pressed to open a panel under it: the clock, the notices, the
 * settings, the switcher of the path and the filter are all this one part, so
 * they look, open and close alike. It closes on a press outside, on Escape,
 * on following a link inside, and when another one opens.
 */
const props = defineProps<{
  /** What the trigger is, when its own text does not say it. */
  label?: string;
  /** Edge of the trigger the panel lines up with. */
  align?: "start" | "center" | "end";
  /** Closes the panel whenever it changes. */
  routeKey?: string;
}>();

const root = ref<HTMLDetailsElement | null>(null);
function close() {
  if (root.value) root.value.open = false;
}
function onPointerDown(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) close();
}
function onEscape() {
  if (!root.value?.open) return;
  close();
  root.value.querySelector("summary")?.focus();
}
function onPanelClick(event: MouseEvent) {
  if ((event.target as Element).closest("a")) close();
}
onMounted(() => document.addEventListener("pointerdown", onPointerDown));
onBeforeUnmount(() =>
  document.removeEventListener("pointerdown", onPointerDown),
);
watch(() => props.routeKey, close);
</script>
<template>
  <details
    ref="root"
    class="popover"
    :class="`is-${align ?? 'start'}`"
    name="popover"
    @keydown.esc="onEscape"
  >
    <summary class="popover-trigger" :aria-label="label" :title="label">
      <slot name="trigger" />
    </summary>
    <div class="popover-panel" @click="onPanelClick"><slot /></div>
  </details>
</template>
<style>
/* Every press in the top bar and the path answers the same way. */
.popover-trigger,
.bar-link {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  list-style: none;
}
.popover-trigger::-webkit-details-marker {
  display: none;
}
.popover-trigger:hover,
.popover[open] > .popover-trigger,
.bar-link:hover {
  background: var(--pick);
}
.popover-trigger:focus-visible,
.bar-link:focus-visible,
.popover-row:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: -2px;
}
.popover {
  position: relative;
}
.popover-panel {
  position: absolute;
  z-index: 30;
  top: 100%;
  left: 0;
  width: min(var(--popover-width, 240px), 100vw - 2 * var(--page-gutter));
  max-height: calc(
    100vh - var(--header-height) - var(--header-menu-height) - 24px
  );
  overflow-y: auto;
  border: 1px solid var(--line-light);
  background: var(--write);
}
.popover.is-center .popover-panel {
  left: 50%;
  transform: translateX(-50%);
}
.popover.is-end .popover-panel {
  right: 0;
  left: auto;
}
/* A panel is sections, a section is rows. Rows reach the panel's edges and the
   rules between sections, so the one pointed at fills its place with no strip
   of white left above or below. */
.popover-section + .popover-section {
  border-top: 1px solid var(--line-light);
}
.popover-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  margin: 0;
  padding: 0 16px;
  color: var(--muted);
  font-size: var(--type-caption);
  font-weight: 600;
  letter-spacing: 0;
}
.popover-row {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 12px 16px;
  border: 0;
  background: none;
  font-weight: 500;
  text-align: left;
}
a.popover-row,
button.popover-row,
label.popover-row {
  cursor: pointer;
}
a.popover-row:hover,
button.popover-row:not(:disabled):hover,
label.popover-row:hover,
.popover-row:is([aria-current="page"], [aria-pressed="true"]) {
  background: var(--pick);
}
.popover-row:is([aria-current="page"], [aria-pressed="true"]) {
  font-weight: 700;
}
.popover-row:disabled {
  color: var(--muted);
}
.popover-row small {
  color: var(--muted);
  font-weight: 400;
  line-height: var(--leading-caption);
}
svg.ui-icon:where(.popover *, .bar-link *) {
  width: 20px;
  height: 20px;
}
</style>
