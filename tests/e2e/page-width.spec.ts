import { test, expect } from "@playwright/test";

/**
 * No page is wider than the screen.
 *
 * Until 2026-12-27 the one-row header started at 768px but needs 1149px, so
 * every page scrolled sideways on tablets (333px at 768px) and on small
 * phones (49px at 320px). Nothing noticed: no test looked at the width. The
 * widths below stand on both sides of every step the header takes.
 */
const WIDTHS = [320, 359, 360, 375, 389, 390, 414, 640, 767, 768, 820, 1024, 1151, 1152, 1280];
const PAGES = ["/", "/wochenkarte", "/menu", "/feiern", "/ueber-uns", "/kontakt"];

for (const path of PAGES) {
  test(`${path} is never wider than the screen`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status(), `${path}: status`).toBe(200);
    const tooWide: string[] = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (over > 0) tooWide.push(`${width}px: ${over}px too wide`);
    }
    expect(tooWide).toEqual([]);
  });
}

test("the header keeps its buttons inside the screen and its links reachable", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    // The outermost button; a header that clips instead of scrolling would pass the check above.
    const toggle = await header.getByRole("button", { name: /Theme wechseln/ }).boundingBox();
    expect(toggle!.x + toggle!.width, `${width}px: right edge`).toBeLessThanOrEqual(width);
    // Exactly one of the two link rows shows, never none and never both.
    await expect(header.getByRole("link", { name: "Speisekarte" }), `${width}px`).toHaveCount(1);
  }
});
