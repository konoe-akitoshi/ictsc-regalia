<script setup lang="ts">
import UiIcon from "@ictsc/ui/components/UiIcon.vue";
import type { Deployment } from "~/features/deployment";

defineProps<{
  deployments: Deployment[];
  penaltyThreshold: number;
  /** A redeploy request is being sent. */
  deploying: boolean;
  /** The deployment event stream is reconnecting. */
  streamError: boolean;
  resetDisabled: boolean;
}>();
defineEmits<{ reset: [] }>();
</script>
<template>
  <section class="content-section deployment-section">
    <h2>再展開</h2>
    <p class="deployment-limit">減点なしの上限: {{ penaltyThreshold }}回</p>
    <!-- Kept in the reading column, away from the answer submit button; the
         dialog still asks before anything is reset. -->
    <button
      class="button-secondary detail-reset"
      type="button"
      :disabled="resetDisabled"
      @click="$emit('reset')"
    >
      <UiIcon name="history" />環境をリセット
    </button>
    <p v-if="deploying" role="status">QUEUED — 再展開を要求中</p>
    <p v-if="streamError" role="alert">更新の接続を確認しています</p>
    <p v-if="!deployments.length" class="list-empty">
      再展開履歴はありません。
    </p>
    <!-- Each field starts on a column line; the slashes are read aloud
         but not shown. -->
    <ul v-else class="deployment-list">
      <li v-for="d in deployments" :key="d.revision" class="list-row">
        <span>#{{ d.revision }}</span
        ><span>{{ ` ${d.status}` }}</span
        ><span
          ><span class="deployment-separator"> /</span> 減点
          <span>{{ d.penalty }}</span></span
        ><span
          ><span class="deployment-separator"> /</span> 残り
          <span>{{ d.allowedDeploymentCount }}</span
          >回</span
        >
      </li>
    </ul>
  </section>
</template>

<style scoped>
.deployment-limit {
  margin: 0 0 16px;
  color: var(--muted);
}
.deployment-list {
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}
.deployment-list .list-row {
  grid-template-columns: 72px minmax(0, 1fr) auto auto;
  column-gap: 16px;
}
.deployment-separator {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
