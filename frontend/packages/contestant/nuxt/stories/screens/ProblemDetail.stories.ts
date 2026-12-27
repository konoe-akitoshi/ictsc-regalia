import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import MarkdownContent from "@ictsc/ui/components/MarkdownContent.vue";
import PagePath from "~/components/PagePath.vue";
import CompetitionHeaderView from "~/components/header/CompetitionHeaderView.vue";
import AnswerForm from "~/components/problem/AnswerForm.vue";
import AnswerHistory from "~/components/problem/AnswerHistory.vue";
import DeploymentHistory from "~/components/problem/DeploymentHistory.vue";
import ProblemHero from "~/components/problem/ProblemHero.vue";
import { withContestantFrame } from "~/stories/decorators";
import {
  answers,
  header,
  makeDeployment,
  problemBody,
  problems,
} from "~/stories/fixtures";

const problem = problems.find((p) => p.code === "B02")!;

type ScreenArgs = { cooldownMinutes: number };

const meta = {
  title: "Contestant/Screens/ProblemDetail",
  decorators: [withContestantFrame()],
  parameters: {
    layout: "fullscreen",
    bodyClass: "detail-page",
    route: "/problems/B02",
  },
  args: { cooldownMinutes: 0 },
  render: (args) => ({
    components: {
      AnswerForm,
      AnswerHistory,
      CompetitionHeaderView,
      DeploymentHistory,
      MarkdownContent,
      ProblemHero,
      PagePath,
    },
    setup: () => ({
      args,
      body: ref(""),
      contentGrid: ref<HTMLElement | null>(null),
      answerWidth: ref<number>(),
      answerHeight: ref<number>(),
      header: { ...header, routeKey: "/problems/B02" },
      siblings: problems.map((p) => ({
        to: `/problems/${p.code}`,
        code: p.code,
        label: p.title,
      })),
      problem,
      problemBody,
      answers,
      deployments: [makeDeployment(1, "COMPLETED")],
    }),
    template: `
<CompetitionHeaderView v-bind="header" />
<main>
  <PagePath group="問題" group-to="/problems" :name="problem.code" :current="'/problems/' + problem.code" :items="siblings" :heading="false" />
  <div class="detail-layout">
    <article class="problem-content">
      <ProblemHero
        :title="problem.title"
        :category="problem.category"
        :score="problem.score"
        :max-score="problem.maxScore"
      />
      <div
        ref="contentGrid"
        class="content-grid"
        :style="answerWidth ? { '--answer-width': answerWidth + 'px' } : {}"
      >
        <section class="reading-section">
          <div class="reading-copy"><MarkdownContent :source="problemBody" /></div>
        </section>
        <AnswerForm
          v-model:body="body"
          v-model:width="answerWidth"
          v-model:height="answerHeight"
          :container="contentGrid"
          :open="true"
          :sending="false"
          :submitted="false"
          :cooldown-seconds="args.cooldownMinutes * 60"
          saved-at=""
          save-error=""
          :max-length="3000"
          :allow-attachments="true"
        />
        <DeploymentHistory
          :deployments="deployments"
          :penalty-threshold="2"
          :deploying="false"
          :stream-error="false"
          :reset-disabled="false"
        />
        <AnswerHistory
          :problem-code="problem.code"
          :answers="answers"
          :now="header.now"
          :selected-answer-number="null"
        />
      </div>
    </article>
  </div>
</main>`,
  }),
} satisfies Meta<ScreenArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Cooldown: Story = {
  args: { cooldownMinutes: 18 },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
