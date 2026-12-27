import type { Meta, StoryObj } from "@storybook/vue3-vite";
import CompetitionHeaderView from "~/components/header/CompetitionHeaderView.vue";
import ProblemListView from "~/components/problem/ProblemListView.vue";
import { problemStatus } from "~/features/problem/status";
import { withContestantFrame } from "~/stories/decorators";
import { header, problems, sections } from "~/stories/fixtures";

const entries = Object.values(sections);
const items = problems.map((problem) => ({
  problem,
  status: problemStatus(problem),
  cooldownMinutes: problem.code === "A02" ? 12 : 0,
}));

const meta = {
  title: "Contestant/Screens/ProblemList",
  decorators: [withContestantFrame()],
  parameters: { layout: "fullscreen", route: "/problems" },
  render: () => ({
    components: { CompetitionHeaderView, ProblemListView },
    setup: () => ({ header, items, entries }),
    template: `<CompetitionHeaderView v-bind="header" /><main><ProblemListView :items="items" :entries="entries" /></main>`,
  }),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
