<script setup lang="ts">
import RequestState from "@ictsc/ui/components/RequestState.vue";
import PagePath from "~/components/PagePath.vue";
import type { RankingSnapshot } from "~/features/ranking";

defineProps<{
  snapshot?: RankingSnapshot;
  /** The viewer's team, highlighted in the table. */
  ownTeamCode?: number;
  pending?: boolean;
  error?: unknown;
}>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <PagePath group="順位表" />
  <p v-if="snapshot?.frozen" class="page-note">
    順位表は凍結中です {{ snapshot.frozenAt }}
  </p>
  <RequestState :error="error" :pending="pending" @retry="$emit('retry')"
    ><p v-if="snapshot?.hidden" class="list-empty">
      採点は競技終了後に行います。順位は最終結果の公開後に表示されます。
    </p>
    <template v-else
      ><section class="list ranking-table">
        <div class="list-row list-heading ranking-row ranking-heading">
          <span>順位</span
          ><span class="ranking-team"><span>チーム</span><span>所属</span></span
          ><span class="ranking-score">得点</span>
        </div>
        <div
          v-for="r in snapshot?.ranking"
          :key="r.teamCode"
          class="list-row ranking-row"
          :class="{
            'is-team is-picked': r.teamCode === ownTeamCode,
          }"
        >
          <span class="ranking-position">{{ r.rank }}</span
          ><span class="ranking-team"
            ><span class="ranking-name"
              ><strong>{{ r.teamName }}</strong
              ><small
                v-if="r.teamCode === ownTeamCode"
                class="ranking-own-marker"
                >自チーム</small
              ></span
            ><span class="ranking-organization">{{
              r.organization
            }}</span></span
          ><span class="ranking-score">{{ r.score.toLocaleString() }}</span>
        </div>
      </section>
      <p v-if="!snapshot?.ranking.length" class="list-empty">
        順位はまだありません。
      </p></template
    ></RequestState
  >
</template>
<style scoped>
.ranking-row {
  /* The same width in every row, or the columns before it would not line up. */
  grid-template-columns: 72px minmax(0, 1fr) 80px;
}
.ranking-position {
  color: var(--muted);
}
.ranking-team {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  align-items: baseline;
  column-gap: 16px;
  padding-right: 16px;
}
.ranking-own-marker {
  margin-left: 12px;
  white-space: nowrap;
}
.ranking-organization {
  color: var(--muted);
}
.ranking-score {
  text-align: right;
}
.ranking-row:not(.ranking-heading) .ranking-score {
  font-weight: 700;
}
.is-team .ranking-position {
  color: var(--ink);
  font-weight: 700;
}
/* A phone gives the organization a line of its own under the name. */
@media (max-width: 760px) {
  .ranking-row {
    grid-template-columns: 40px minmax(0, 1fr) auto;
  }
  .ranking-team {
    grid-template-columns: minmax(0, 1fr);
  }
  .ranking-heading .ranking-team > :last-child {
    display: none;
  }
  .ranking-organization {
    font-size: var(--type-caption);
    line-height: var(--leading-caption);
  }
}
</style>
