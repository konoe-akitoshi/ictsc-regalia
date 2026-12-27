<script setup lang="ts">
import ProblemListView from "~/components/problem/ProblemListView.vue";
useHead({ title: "問題" });
const { data, pending, error, refresh } = await useCompetition();
const items = await useProblemItems();
const resultsHidden = computed(() => data.value?.ranking.hidden ?? false);
</script>
<template>
  <main>
    <ProblemListView
      :items="items"
      :entries="data?.schedule?.entries"
      :results-hidden="resultsHidden"
      :pending="pending && !data"
      :error="error"
      @retry="refresh"
    />
  </main>
</template>
