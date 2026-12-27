<script setup lang="ts">
import ActivityView from "~/components/activity/ActivityView.vue";
import PagePath from "~/components/PagePath.vue";
import { api } from "@ictsc/api";
import { fetchActivity } from "~/features/activity";
const now = useClock();
useHead({ title: "提出履歴" });
const { data, error, pending, refresh } = await useAsyncData("activity", () =>
  fetchActivity(api),
);
const { data: competition } = await useCompetition();
</script>
<template>
  <main>
    <PagePath group="問題" group-to="/problems" name="提出履歴" />
    <ActivityView
      :entries="data ?? undefined"
      :now="now"
      :results-hidden="competition?.ranking.hidden ?? false"
      :pending="pending && !data"
      :error="error"
      @retry="refresh"
    />
  </main>
</template>
