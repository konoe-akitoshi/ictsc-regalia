<template>
  <div class="header-tools"><slot /></div>
</template>
<style scoped>
.header-tools {
  position: relative;
  display: flex;
  justify-content: flex-end;
  /* The icons, not their boxes, end on the page's edge. */
  margin-right: calc((20px - 48px) / 2);
}
.header-tools :deep(.popover-trigger) {
  position: relative;
  justify-content: center;
  width: 48px;
  height: var(--header-height);
}
/* Both panels end where the last icon's box does, whichever opened them. */
.header-tools :deep(.popover) {
  position: static;
}
@media (max-width: 760px) {
  .header-tools :deep(.popover-trigger) {
    width: 40px;
  }
  .header-tools {
    margin-right: calc((20px - 40px) / 2);
  }
}
</style>
