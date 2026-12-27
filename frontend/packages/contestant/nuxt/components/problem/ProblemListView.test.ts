import { describe, expect, it } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import ProblemListView, { type ProblemListItem } from "./ProblemListView.vue";
import type { Problem } from "~/features/models";
import { problemStatus } from "~/features/problem/status";

const section = (name: string, startAt: string, endAt: string) => ({
  name,
  startAt,
  endAt,
});
const day1 = section(
  "day1",
  "2026-09-01T00:00:00+09:00",
  "2026-09-02T00:00:00+09:00",
);
const day2 = section(
  "day2",
  "2026-09-02T00:00:00+09:00",
  "2026-09-03T00:00:00+09:00",
);

const problem = (
  code: string,
  schedule: typeof day1,
  score?: number,
  category = "ネットワーク",
): Problem => ({
  code,
  title: `問題 ${code}`,
  category,
  maxScore: 100,
  submissionableSchedules: [schedule],
  submissionStatus: { isSubmittable: schedule === day2 },
  score:
    score == null
      ? undefined
      : { markedScore: score, penalty: 0, score, maxScore: 100 },
});

const items: ProblemListItem[] = [
  problem("A01", day1, 100),
  problem("A02", day2, 40, "サーバー"),
  problem("A03", day2),
].map((p) => ({ problem: p, status: problemStatus(p), cooldownMinutes: 0 }));

function mountList(
  props: Partial<InstanceType<typeof ProblemListView>["$props"]> = {},
) {
  return mount(ProblemListView, {
    props: { items, entries: [day1, day2], ...props },
    global: { stubs: { NuxtLink: RouterLinkStub } },
  });
}

const rowCodes = (wrapper: ReturnType<typeof mountList>) =>
  wrapper.findAll("a.problem-row .problem-id").map((id) => id.text());
const row = (wrapper: ReturnType<typeof mountList>, code: string) =>
  wrapper
    .findAllComponents(RouterLinkStub)
    .find((link) => link.props("to") === `/problems/${code}`)!;

describe("ProblemListView", () => {
  it("groups problems by section with open sections first", () => {
    const wrapper = mountList();
    expect(wrapper.findAll("h2").map((h) => h.text())).toEqual([
      "2日目",
      "1日目",
    ]);
    expect(rowCodes(wrapper)).toEqual(["A02", "A03", "A01"]);
    expect(row(wrapper, "A01").classes()).toContain("is-answer-closed");
  });

  it("filters by status and resets the filters", async () => {
    const wrapper = mountList();
    await wrapper
      .findAll('input[type="checkbox"][value="unanswered"]')[0]!
      .setValue(true);
    expect(rowCodes(wrapper)).toEqual(["A03"]);
    await wrapper.find(".filter-reset").trigger("click");
    expect(rowCodes(wrapper)).toHaveLength(3);
  });

  it("keeps the score with what it is out of, and the wait apart", () => {
    const wrapper = mountList({
      items: items.map((item) =>
        item.problem.code === "A03"
          ? { ...item, status: "pending", cooldownMinutes: 5 }
          : item,
      ),
    });
    const cells = (code: string) =>
      [".problem-wait", ".problem-score", ".problem-max"].map((cell) =>
        row(wrapper, code).find(cell).text(),
      );
    expect(cells("A02")).toEqual(["", "40", "/ 100"]);
    expect(cells("A03")).toEqual(["5分後", "採点中", "/ 100"]);
    expect(row(wrapper, "A01").text()).toContain("受付時間外");
  });

  it("shows the empty and error states", async () => {
    expect(mountList({ items: [] }).text()).toContain(
      "該当する問題はありません。",
    );
    const failed = mountList({ items: [], error: "failed" });
    await failed.find("button").trigger("click");
    expect(failed.emitted("retry")).toHaveLength(1);
  });

  it("shows submissions as submitted while results are hidden", () => {
    const hidden = problem("A03", day2);
    const wrapper = mountList({
      resultsHidden: true,
      items: [
        {
          problem: hidden,
          status: problemStatus(hidden, true, true, true),
          cooldownMinutes: 0,
        },
      ],
    });
    expect(row(wrapper, "A03").find(".problem-score").text()).toBe("提出済み");
    expect(wrapper.text()).not.toContain("採点中");
    expect(
      wrapper
        .findAll(".problem-filter fieldset")[0]!
        .findAll("label")
        .map((label) => label.text()),
    ).toEqual(["未回答", "提出済み"]);
  });
});
