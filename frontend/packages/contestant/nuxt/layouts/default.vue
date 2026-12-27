<script setup lang="ts">
import { onStreamRefused, STREAM_REFUSED_MESSAGE } from "@ictsc/api";
import { teamStyle } from "@ictsc/ui/colors";
import HeaderSettings from "~/components/header/HeaderSettings.vue";
import HeaderTools from "~/components/header/HeaderTools.vue";
const { viewer } = useSession();
useAnswerStream();
const streamRefused = ref(false);
let stopWatchingStreams: (() => void) | undefined;
onMounted(() => {
  stopWatchingStreams = onStreamRefused((refused) => {
    streamRefused.value = refused;
  });
});
onUnmounted(() => stopWatchingStreams?.());
</script>
<template>
  <div
    class="site"
    :style="
      teamStyle(viewer?.state === 'CONTESTANT' ? viewer.team.color : undefined)
    "
  >
    <CompetitionHeader v-if="viewer?.state === 'CONTESTANT'" />
    <header v-else class="signed-out-header">
      <NuxtLink class="brand" to="/" aria-label="ICTSC 2026 REGALIA ホーム">
        <BrandLogo />
      </NuxtLink>
      <HeaderTools><HeaderSettings signed-out /></HeaderTools>
    </header>
    <p v-if="streamRefused" role="status" class="state-message error-message">
      {{ STREAM_REFUSED_MESSAGE }}
    </p>
    <slot />
    <SiteFooter />
  </div>
</template>
<style scoped>
.signed-out-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(100%, var(--page-max-width));
  height: var(--header-height);
  margin: 0 auto;
  padding: 0 var(--page-gutter);
  /* Drawn inside, so the bar stays on the module. */
  box-shadow: inset 0 -1px var(--line-light);
}
</style>
