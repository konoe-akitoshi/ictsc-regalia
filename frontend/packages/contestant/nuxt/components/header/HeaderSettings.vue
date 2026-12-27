<script setup lang="ts">
import { onMounted } from "vue";
import UiIcon from "@ictsc/ui/components/UiIcon.vue";
import { initializeTheme, useTheme } from "@ictsc/ui/theme";
import PopoverMenu from "~/components/PopoverMenu.vue";

defineProps<{
  /** Before signing in, only the screen can be set. */
  signedOut?: boolean;
  teamName?: string;
  signingOut?: boolean;
  signOutError?: string;
  routeKey?: string;
}>();
defineEmits<{ signOut: [] }>();

const { preference, setPreference } = useTheme();
onMounted(initializeTheme);
const themes = [
  { value: "system", label: "自動", icon: "auto" },
  { value: "light", label: "明るい", icon: "sun" },
  { value: "dark", label: "暗い", icon: "moon" },
] as const;
</script>
<template>
  <PopoverMenu
    class="header-settings"
    align="end"
    label="設定"
    :route-key="routeKey"
  >
    <template #trigger><UiIcon name="gear" /></template>
    <section v-if="!signedOut" class="popover-section">
      <NuxtLink class="popover-row" to="/profile"
        ><UiIcon name="user" /><span class="settings-profile"
          >プロフィール<small v-if="teamName">{{ teamName }}</small></span
        ></NuxtLink
      >
    </section>
    <section class="popover-section">
      <h2 class="popover-heading">画面の明るさ</h2>
      <button
        v-for="theme in themes"
        :key="theme.value"
        type="button"
        class="popover-row"
        :aria-pressed="preference === theme.value"
        @click="setPreference(theme.value)"
      >
        <UiIcon :name="theme.icon" /><span>{{ theme.label }}</span>
      </button>
    </section>
    <section v-if="!signedOut" class="popover-section">
      <button
        type="button"
        class="popover-row"
        :disabled="signingOut"
        @click="$emit('signOut')"
      >
        <UiIcon name="sign-out" /><span class="settings-profile"
          >{{ signingOut ? "処理中…" : "ログアウト"
          }}<small v-if="signOutError" role="alert">{{
            signOutError
          }}</small></span
        >
      </button>
    </section>
  </PopoverMenu>
</template>
<style scoped>
.settings-profile {
  display: grid;
  overflow-wrap: anywhere;
}
</style>
