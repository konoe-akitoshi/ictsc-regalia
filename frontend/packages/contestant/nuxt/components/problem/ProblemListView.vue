<script setup lang="ts">
import { computed, ref } from "vue";
import RequestState from "@ictsc/ui/components/RequestState.vue";
import UiIcon from "@ictsc/ui/components/UiIcon.vue";
import PagePath from "~/components/PagePath.vue";
import PopoverMenu from "~/components/PopoverMenu.vue";
import ProblemRow from "~/components/ProblemRow.vue";
import type { ScheduleEntry } from "~/features/models";
import { groupProblems } from "~/features/problem/group";
import type { ProblemListItem } from "~/features/problem/item";
import { statusLabels, statusOptions } from "~/features/problem/status";
import { sectionTitle } from "~/features/schedule/sections";

export type { ProblemListItem };

/**
 * One fact to a column, so each reads straight down: which problem, when it
 * can be answered again, and the score. The score and what it is out of are
 * one fact ("84 / 120"), kept together and lined up at the slash.
 */
const props = defineProps<{
  items: ProblemListItem[];
  /** The contest's schedule, to name the sections by. */
  entries?: readonly ScheduleEntry[];
  /** 二次予選モードで最終公開前。採点中と得点を出さない。 */
  resultsHidden?: boolean;
  pending?: boolean;
  error?: unknown;
}>();
defineEmits<{ retry: [] }>();

const statuses = ref<string[]>([]);
const categories = ref<string[]>([]);
const filters = computed(() => [
  {
    legend: "状態",
    chosen: statuses,
    options: Object.entries(statusOptions(!!props.resultsHidden)),
  },
  {
    legend: "カテゴリ",
    chosen: categories,
    options: [...new Set(props.items.map((item) => item.problem.category))]
      .sort()
      .map((name) => [name, name] as const),
  },
]);
const filterCount = computed(
  () => statuses.value.length + categories.value.length,
);
function resetFilters() {
  statuses.value = [];
  categories.value = [];
}

const groups = computed(() => {
  const byCode = new Map(props.items.map((item) => [item.problem.code, item]));
  return groupProblems(props.items.map((item) => item.problem))
    .map((group) => {
      const entry = group.problems[0]?.submissionableSchedules[0];
      return {
        key: group.key,
        title: entry ? sectionTitle(entry, props.entries ?? [entry]) : "",
        items: group.problems
          .map((problem) => byCode.get(problem.code)!)
          .filter(
            ({ problem, status }) =>
              (!statuses.value.length || statuses.value.includes(status)) &&
              (!categories.value.length ||
                categories.value.includes(problem.category)),
          ),
      };
    })
    .filter((group) => group.items.length);
});
</script>
<template>
  <div class="problem-list">
    <PagePath group="問題">
      <NuxtLink class="bar-link" to="/activity"
        ><UiIcon name="history" />提出履歴</NuxtLink
      >
      <PopoverMenu align="end" class="problem-filter">
        <template #trigger
          ><UiIcon name="filter" />絞り込み<b v-if="filterCount">{{
            filterCount
          }}</b></template
        >
        <fieldset
          v-for="filter in filters"
          :key="filter.legend"
          class="popover-section"
        >
          <legend class="popover-heading">{{ filter.legend }}</legend>
          <label
            v-for="[value, label] in filter.options"
            :key="value"
            class="popover-row"
            ><input
              v-model="filter.chosen.value"
              type="checkbox"
              :value="value"
            /><span>{{ label }}</span></label
          >
        </fieldset>
      </PopoverMenu>
      <button
        v-if="filterCount"
        type="button"
        class="bar-link filter-reset"
        aria-label="絞り込みを解除"
        @click="resetFilters"
      >
        解除
      </button>
    </PagePath>
    <RequestState :pending="pending" :error="error" @retry="$emit('retry')">
      <div class="list-columns">
        <section v-for="group in groups" :key="group.key" class="list">
          <div class="list-row list-heading problem-row problem-heading">
            <h2>{{ group.title }}</h2>
            <span class="problem-category">カテゴリ</span
            ><span class="problem-wait">再提出</span
            ><span class="problem-score-heading">得点</span>
          </div>
          <ProblemRow
            v-for="{ problem: p, status, cooldownMinutes } in group.items"
            :key="p.code"
            :to="`/problems/${p.code}`"
            :code="p.code"
            :title="p.title"
            :category="p.category"
            :time="cooldownMinutes ? `${cooldownMinutes}分後` : ''"
            :score="
              status === 'pending' || resultsHidden ? undefined : p.score?.score
            "
            :state="status === 'unanswered' ? '' : statusLabels[status]"
            :max-score="p.maxScore"
            :closed="!p.submissionStatus?.isSubmittable"
          />
        </section>
      </div>
      <p v-if="!groups.length" class="list-empty">該当する問題はありません。</p>
    </RequestState>
  </div>
</template>
<style scoped>
.problem-heading h2 {
  grid-column: 1 / span 2;
  margin: 0;
  color: var(--ink);
  font-size: var(--type-body);
  font-weight: 700;
}
.problem-filter {
  --popover-width: 240px;
}
fieldset {
  margin: 0;
  padding: 0;
  border: 0 solid var(--line-light);
}
fieldset .popover-row {
  min-height: 40px;
  padding: 8px 16px;
}
legend {
  width: 100%;
}
input[type="checkbox"] {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--go);
}
@media (max-width: 760px) {
  .problem-heading h2 {
    grid-column: 1;
    white-space: nowrap;
  }
}
</style>
