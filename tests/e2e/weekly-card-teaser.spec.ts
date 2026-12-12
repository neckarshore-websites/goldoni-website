import { expect, test } from "@playwright/test";
import weeklyCard from "../../src/data/empfehlungskarte.json";
import { formatMenuDate } from "../../src/lib/menu";

/**
 * The weekly card is easy to find (agent-bridge#62): the mobile menu row shows
 * "Wochenkarte" in full, and the homepage names dishes from the card directly
 * after the hero. Everything is compared with the card's own data file, so a
 * new weekly card needs no change here.
 */

for (const width of [358, 375, 390, 430]) {
  test(`menu row at ${width}px: "Wochenkarte" is fully visible, the last link is reachable`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const row = page.getByRole("banner").getByRole("list").filter({ visible: true });
    const first = (await row.getByRole("link", { name: "Wochenkarte" }).boundingBox())!;
    expect(first.x).toBeGreaterThanOrEqual(0);
    expect(first.x + first.width).toBeLessThanOrEqual(width);

    await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
    const last = (await row.getByRole("link", { name: "Kontakt" }).boundingBox())!;
    /* 40px: the fade on the right edge, which the last link has to clear. */
    expect(last.x + last.width).toBeLessThanOrEqual(width - 40);
  });
}

test("desktop: the menu row shows all five links without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const row = page.getByRole("banner").getByRole("list").filter({ visible: true });
  await expect(row.getByRole("link")).toHaveCount(5);
  expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("homepage: the teaser follows the hero and shows date and dishes of the current card", async ({ page }) => {
  await page.goto("/");
  const headings = await page.locator("main h1, main h2").allTextContents();
  const hero = headings.indexOf("Ristorante Goldoni");
  expect(hero).toBeGreaterThanOrEqual(0);
  expect(headings[hero + 1]).toBe("Aktuelle Wochenkarte");

  const teaser = page.getByRole("region", { name: "Aktuelle Wochenkarte" });
  await expect(teaser).toContainText(`Gültig ab ${formatMenuDate(weeklyCard.updated)}`);
  const expected = weeklyCard.categories.slice(0, 3).map((category) => category.items[0].name);
  await expect(teaser.getByRole("listitem")).toHaveCount(expected.length);
  for (const [i, name] of expected.entries()) {
    await expect(teaser.getByRole("listitem").nth(i)).toContainText(name);
  }
  await teaser.getByRole("link", { name: /Zur Wochenkarte/ }).click();
  await expect(page).toHaveURL(/\/wochenkarte$/);
  for (const name of expected) await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
});
