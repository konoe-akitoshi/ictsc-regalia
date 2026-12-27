<script setup lang="ts">
import { api } from "@ictsc/api";
import { fetchRule } from "~/features/rule";
useHead({ title: "ルール" });
const { data, error, pending, refresh } = await useAsyncData("rule", () =>
  fetchRule(api),
);
</script>
<template>
  <RequestState :error="error" :pending="pending" @retry="refresh"
    ><MarkdownContent v-if="data" class="guide-text" :source="data.markdown"
  /></RequestState>
</template>
<style scoped>
.guide-text :deep(> :first-child),
.guide-text > :first-child {
  margin-top: 0;
}
</style>
