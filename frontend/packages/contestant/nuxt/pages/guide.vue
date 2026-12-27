<script setup lang="ts">
import PagePath from "~/components/PagePath.vue";
/** What the organizers tell the teams: one place, three pages. */
const items = [
  { to: "/guide", label: "スケジュール" },
  { to: "/guide/rule", label: "ルール" },
  { to: "/guide/teams", label: "チーム" },
];
const route = useRoute();
const current = computed(() => route.path.replace(/\/$/, ""));
const name = computed(
  () => items.find((item) => item.to === current.value)?.label ?? "大会案内",
);
</script>
<template>
  <main>
    <PagePath group="大会案内" :name="name" :current="current" :items="items" />
    <NuxtPage />
  </main>
</template>
