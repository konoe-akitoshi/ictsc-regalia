<script setup lang="ts">
import MarkdownContent from "@ictsc/ui/components/MarkdownContent.vue";
import RequestState from "@ictsc/ui/components/RequestState.vue";
import type { TeamProfile } from "~/features/models";

defineProps<{
  teams?: TeamProfile[];
  pending?: boolean;
  error?: unknown;
}>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <RequestState :error="error" :pending="pending" @retry="$emit('retry')"
    ><div class="list-columns">
      <section v-for="team in teams" :key="team.code" class="list">
        <header class="list-row list-heading team-heading">
          <h2>{{ team.name }}</h2>
          <span>{{ team.organization }}</span>
        </header>
        <article
          v-for="member in team.members"
          :key="member.name"
          class="list-row team-member"
        >
          <h3>
            {{ member.displayName }} <small>@{{ member.name }}</small>
          </h3>
          <MarkdownContent
            v-if="member.selfIntroduction"
            :source="member.selfIntroduction"
            block-external-images
          />
        </article>
      </section></div
  ></RequestState>
</template>
<style scoped>
.team-heading {
  grid-template-columns: minmax(0, 1fr) auto;
  height: auto;
  column-gap: 16px;
}
.team-heading span {
  line-height: var(--leading-caption);
}
h2,
h3 {
  margin: 0;
  font-size: var(--type-body);
  line-height: inherit;
}
h2 {
  color: var(--ink);
  font-weight: 700;
}
h3 {
  font-weight: 600;
}
.team-member {
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  column-gap: 24px;
}
.team-member :deep(.markdown) {
  --md-line: var(--leading-body);
  /* A line of the row like the name beside it, on the same baseline. */
  font-family: var(--sans-id);
}
.team-member :deep(.markdown > :first-child) {
  margin-top: 0;
}
.team-member :deep(.markdown > :last-child) {
  margin-bottom: 0;
}
@media (max-width: 760px) {
  .team-member {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
