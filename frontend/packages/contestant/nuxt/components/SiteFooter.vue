<template>
  <!-- What this site is on the left, whose it is on the right. -->
  <footer class="site-footer">
    <span>競技システム REGALIA</span><span>ICTSC 2026</span>
  </footer>
</template>
<style scoped>
.site-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-content: center;
  justify-content: space-between;
  column-gap: 24px;
  width: 100%;
  max-width: var(--page-max-width);
  min-height: 64px;
  margin: 0 auto;
  padding: 0 var(--page-gutter);
  color: var(--muted);
  font-family: var(--sans-id);
  font-size: var(--type-caption);
  line-height: var(--leading-caption);
}
</style>
