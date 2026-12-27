import { expect, type Page } from "@playwright/test";
import { defineLayout, expectLayout } from "../../packages/layout-check/src";

/** The grid of styles.css, as the contestant and admin pages must show it. */
export const layout = defineLayout({
  module: 8,
  columns: {
    container: "main",
    count: { 0: 4, 761: 8, 1001: 12 },
    gutter: { 0: 16, 761: 24 },
  },
  typeSizes: [12, 16, 20, 32, 48],
  // Mono type looks larger than the text around it, so code is set smaller.
  // Headings in Markdown step down in em (application.css).
  typeSizesIn: {
    "code, pre": [14],
    ".markdown :is(h1, h2, h3, h4)": [24, 20, 18, 17],
  },
  onColumns: [
    // A page inside a group is named after it: "大会案内 / ルール".
    { selector: "h1:not(.markdown h1, .page-path h1)", from: 0 },
    // Every list is made of the same rows, set on the first column.
    { selector: ".list-row > :first-child", from: 0 },
    // In a list the text is set in from the row's first cell.
    {
      selector: ".markdown > :is(p, h2, h3):not(.list-row *)",
      from: 0,
    },
    { selector: ".markdown table.is-on-grid :is(th, td)", from: 0 },
  ],
  rows: [
    {
      row: "a.problem-row",
      cells: [
        ".problem-id",
        ".problem-title",
        ".problem-category",
        ".problem-wait",
        // What is seen of the score; a dash is followed by hidden text.
        ".problem-score > :first-child",
        ".problem-max",
      ],
      centeredFrom: 761,
    },
    {
      row: ".ranking-row:not(.ranking-heading)",
      cells: [
        ".ranking-position",
        ".ranking-name > strong",
        ".ranking-own-marker",
        ".ranking-organization",
        ".ranking-score",
      ],
      centeredFrom: 761,
    },
  ],
  mayCut: [".problem-title", ".problem-category", ".clock-part"],
  ignore: ["svg", ".visually-hidden", ".katex"],
});

export async function expectOnGrid(page: Page, paths: string[]) {
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeAttached();
    // Resized in place, so the page must also refit itself.
    for (const width of [1440, 1100, 900, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await expectLayout(page, layout, `${path} (${width}px)`);
    }
  }
}

/**
 * For a page whose text the reader has resized: it no longer spans whole
 * columns, so only the rest of the layout holds.
 */
export async function expectEdges(page: Page) {
  await expectLayout(page, { ...layout, onColumns: [] });
}
