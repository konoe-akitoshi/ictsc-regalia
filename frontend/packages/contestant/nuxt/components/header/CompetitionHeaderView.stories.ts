import type { Meta, StoryObj } from "@storybook/vue3-vite";
import CompetitionHeaderView from "./CompetitionHeaderView.vue";
import { contestClock } from "~/features/schedule/clock";
import { withContestantFrame } from "~/stories/decorators";
import { header, sections } from "~/stories/fixtures";

const clockAt = (time: string) =>
  contestClock(Object.values(sections), Date.parse(time));

const meta = {
  component: CompetitionHeaderView,
  title: "Contestant/Header/CompetitionHeaderView",
  decorators: [withContestantFrame()],
  parameters: { layout: "fullscreen", route: "/problems" },
  args: header,
} satisfies Meta<typeof CompetitionHeaderView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {};

/** Too late to correct an answer sent now. */
export const LastCall: Story = {
  args: { clock: { ...header.clock, text: "0:12", lastCall: true } },
};

export const BeforeStart: Story = {
  args: { clock: clockAt("2026-08-31T21:00:00+09:00") },
};

export const Finished: Story = {
  args: { clock: clockAt("2026-09-03T09:00:00+09:00"), events: [] },
};

export const NoNotices: Story = {
  args: { notices: [], unreadSlugs: [] },
};

/** 二次予選モードで最終公開前。順位を出さない。 */
export const RankingHidden: Story = { args: { ownRank: undefined } };

export const Mobile: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
