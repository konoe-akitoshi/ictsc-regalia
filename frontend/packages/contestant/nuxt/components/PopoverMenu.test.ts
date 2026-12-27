import { afterEach, describe, expect, it } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import PagePath from "./PagePath.vue";
import PopoverMenu from "./PopoverMenu.vue";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("PopoverMenu", () => {
  const mountOpen = () => {
    const wrapper = mount(PopoverMenu, {
      props: { label: "設定", routeKey: "/a" },
      slots: { trigger: "押す", default: "<a href='#x'>先</a><p>文</p>" },
      attachTo: document.body,
    });
    const details = wrapper.element as HTMLDetailsElement;
    details.open = true;
    return { wrapper, details };
  };

  it("closes on Escape and gives the focus back", async () => {
    const { wrapper, details } = mountOpen();
    await wrapper.find("a").trigger("keydown", { key: "Escape" });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(wrapper.find("summary").element);
  });

  it("closes on a press outside, a link inside and a new route", async () => {
    const { wrapper, details } = mountOpen();
    await wrapper.find("p").trigger("pointerdown");
    await wrapper.find("p").trigger("click");
    expect(details.open).toBe(true);
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(details.open).toBe(false);
    details.open = true;
    await wrapper.find("a").trigger("click");
    expect(details.open).toBe(false);
    details.open = true;
    await wrapper.setProps({ routeKey: "/b" });
    expect(details.open).toBe(false);
  });
});

describe("PagePath", () => {
  const global = { stubs: { NuxtLink: RouterLinkStub } };

  it("is the heading of a group's own page", () => {
    const wrapper = mount(PagePath, { props: { group: "問題" }, global });
    expect(wrapper.find("h1").text()).toBe("問題");
    expect(wrapper.findComponent(RouterLinkStub).exists()).toBe(false);
  });

  it("leads up to the group and across to its neighbors", () => {
    const wrapper = mount(PagePath, {
      props: {
        group: "問題",
        groupTo: "/problems",
        name: "A02",
        current: "/problems/A02",
        heading: false,
        items: ["A01", "A02"].map((code) => ({
          to: `/problems/${code}`,
          code,
          label: `題名 ${code}`,
        })),
      },
      global,
    });
    const links = wrapper.findAllComponents(RouterLinkStub);
    expect(links.map((link) => link.props("to"))).toEqual([
      "/problems",
      "/problems/A01",
      "/problems/A02",
    ]);
    expect(links[2]!.attributes("aria-current")).toBe("page");
    expect(wrapper.find("h1").exists()).toBe(false);
  });
});
