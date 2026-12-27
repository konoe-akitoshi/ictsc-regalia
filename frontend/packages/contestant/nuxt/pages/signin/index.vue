<script setup lang="ts">
import PagePath from "~/components/PagePath.vue";
useHead({ title: "ログイン" });
</script>
<template>
  <main>
    <PagePath group="ログイン" />
    <p class="page-note">
      競技に参加するDiscordアカウントでログインしてください。
    </p>
    <div class="actions">
      <a class="button-primary" href="/api/v1/auth/discord?next=%2F"
        >Discordでログイン</a
      >
    </div>
  </main>
</template>
