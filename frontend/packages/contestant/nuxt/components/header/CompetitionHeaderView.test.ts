import { describe, expect, it, vi } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import CompetitionHeaderView from "./CompetitionHeaderView.vue";
import type { WebPushState } from "~/composables/useWebPush";

vi.mock("@ictsc/ui/theme", async () => {
  const { ref } = await import("vue");
  const preference = ref("system");
  return {
    initializeTheme: () => {},
    useTheme: () => ({
      preference,
      setPreference: (value: string) => (preference.value = value),
    }),
  };
});

const push: WebPushState = {
  status: "unsubscribed",
  supported: true,
  denied: false,
  serverEnabled: true,
  busy: false,
  error: undefined,
};
const now = Date.parse("2026-09-02T12:00:00+09:00");

function mountHeader(
  props: Partial<InstanceType<typeof CompetitionHeaderView>["$props"]> = {},
) {
  return mount(CompetitionHeaderView, {
    props: {
      clock: {
        name: "後半",
        before: "休憩",
        text: "2:14",
        seconds: "34",
        until: "17:00",
        running: true,
        lastCall: false,
        finalMinute: false,
      },
      events: [],
      now,
      notices: Array.from({ length: 6 }, (_, index) => ({
        slug: `n${index}`,
        title: `お知らせ${index}`,
        body: "",
        markdown: "",
        effectiveFrom: `2026-09-02T0${index}:00:00+09:00`,
      })),
      unreadSlugs: ["n5"],
      push,
      ownRank: 7,
      teamName: "KERNEL PANIC",
      routeKey: "/problems",
      ...props,
    },
    global: {
      stubs: { NuxtLink: RouterLinkStub },
      components: { NuxtLink: RouterLinkStub },
    },
  });
}
type Header = ReturnType<typeof mountHeader>;
const current = (wrapper: Header) =>
  wrapper.findAll(".header-menu .is-current").map((link) => link.text());
const pushSwitch = (wrapper: Header) =>
  wrapper.find<HTMLButtonElement>("[role='switch']");

describe("CompetitionHeaderView", () => {
  it("marks the place in the menu a page belongs to", () => {
    expect(current(mountHeader({ routeKey: "/problems/A04" }))).toEqual([
      "問題",
    ]);
    expect(current(mountHeader({ routeKey: "/activity" }))).toEqual(["問題"]);
    expect(current(mountHeader({ routeKey: "/guide/rule" }))).toEqual([
      "大会案内",
    ]);
    expect(current(mountHeader({ routeKey: "/announces" }))).toEqual([]);
  });

  it("shows the own rank only while there is one to show", () => {
    expect(mountHeader().find(".header-rank").text()).toContain("7位");
    expect(
      mountHeader({ ownRank: undefined }).find(".header-rank").exists(),
    ).toBe(false);
  });

  it("opens the clock on what comes next", () => {
    const event = { key: "e", at: now, time: "14:09", wait: "9分後" };
    const wrapper = mountHeader({
      events: [
        {
          ...event,
          what: "遅い SQL",
          verb: "再提出できる",
          to: "/problems/A04",
        },
        { ...event, key: "f", what: "後半", verb: "終了" },
      ],
    });
    const clock = wrapper.find(".competition-clock");
    expect(clock.find("[role='timer']").text()).toBe("2:14");
    const rows = clock.findAll(".clock-event");
    expect(rows.map((row) => row.element.tagName)).toEqual(["A", "DIV"]);
    expect(rows[0]!.text()).toContain("遅い SQL");
  });

  it("lists the newest notices and marks the unread ones", async () => {
    const wrapper = mountHeader();
    const notices = wrapper.find(".header-notices");
    expect(notices.find("summary").attributes("aria-label")).toBe(
      "お知らせ、未読1件",
    );
    const rows = notices.findAll(".notice-row");
    expect(rows).toHaveLength(5);
    expect(rows[0]!.text()).toContain("お知らせ5");
    expect(notices.findAll(".is-unread")).toHaveLength(1);
    await notices.find(".popover-heading button").trigger("click");
    expect(wrapper.emitted("markAllRead")).toHaveLength(1);
  });

  it("switches the browser's notifications on and off", async () => {
    const wrapper = mountHeader();
    await pushSwitch(wrapper).trigger("click");
    expect(wrapper.emitted("enablePush")).toHaveLength(1);
    await wrapper.setProps({ push: { ...push, status: "subscribed" } });
    expect(pushSwitch(wrapper).attributes("aria-checked")).toBe("true");
    await pushSwitch(wrapper).trigger("click");
    expect(wrapper.emitted("disablePush")).toHaveLength(1);
  });

  it("says why notifications cannot be switched on", () => {
    for (const [state, text] of [
      [{ supported: false }, "このブラウザでは使えません"],
      [{ denied: true }, "ブラウザの設定で止められています"],
      [{ serverEnabled: false }, "運営側の準備ができていません"],
    ] as const) {
      const wrapper = mountHeader({ push: { ...push, ...state } });
      expect(pushSwitch(wrapper).text()).toContain(text);
      expect(pushSwitch(wrapper).element.disabled).toBe(true);
    }
  });

  it("offers an unconfirmed subscription again, or to withdraw it", async () => {
    const wrapper = mountHeader({ push: { ...push, status: "unconfirmed" } });
    await pushSwitch(wrapper).trigger("click");
    expect(wrapper.emitted("enablePush")).toHaveLength(1);
    await wrapper
      .findAll(".header-notices button")
      .find((button) => button.text() === "通知の登録を取り消す")!
      .trigger("click");
    expect(wrapper.emitted("disablePush")).toHaveLength(1);
    await wrapper.setProps({ push: { ...push, error: new Error("失敗") } });
    expect(wrapper.find("[role='alert']").text()).toBe("失敗");
  });

  it("holds the profile, the brightness and the logout in the settings", async () => {
    const wrapper = mountHeader();
    const settings = wrapper.find(".header-settings");
    expect(settings.find("a").text()).toContain("KERNEL PANIC");
    const pressed = () =>
      settings.findAll("[aria-pressed='true']").map((button) => button.text());
    expect(pressed()).toEqual(["自動"]);
    await settings.findAll("[aria-pressed]")[2]!.trigger("click");
    expect(pressed()).toEqual(["暗い"]);
    await settings.findAll("button").at(-1)!.trigger("click");
    expect(wrapper.emitted("signOut")).toHaveLength(1);
  });
});
