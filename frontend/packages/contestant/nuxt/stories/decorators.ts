import { onBeforeUnmount } from "vue";
import type { Decorator } from "@storybook/vue3-vite";
import contestantStyles from "~/assets/contestant.css?inline";
import { teamStyle } from "@ictsc/ui/colors";
import SiteFooter from "~/components/SiteFooter.vue";
import { teamColor } from "./fixtures";

// Mirrors layouts/default.vue: team color variables and the site footer.
export function withContestantFrame(color: string = teamColor): Decorator {
  return () => ({
    components: { SiteFooter },
    setup() {
      // The admin stories share this document and keep their own colors.
      const sheet = document.createElement("style");
      sheet.textContent = contestantStyles;
      document.head.append(sheet);
      onBeforeUnmount(() => sheet.remove());
      return { style: teamStyle(color) };
    },
    template: `<div class="site" :style="style"><story /><SiteFooter /></div>`,
  });
}

// Mirrors the problem detail page: sections live inside the content grid.
export const withDetailContent: Decorator = () => ({
  template: `<div class="detail-layout"><article class="problem-content"><div class="content-grid"><story /></div></article></div>`,
});
