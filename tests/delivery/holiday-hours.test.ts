import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FAQS } from "../../src/data/faqs";
import {
  BANNER_HIDDEN_FROM,
  HOLIDAY_DAYS,
  REGULAR_FROM,
  berlinToday,
  dayLabel,
  isHolidayBannerWindow,
  longLabel,
  shortLabel,
  stripSummary,
  upcomingGroups,
} from "../../src/lib/holiday-hours";
import { buildLlmsTxt } from "../../src/lib/llms";
import { ORDERS_FROM, SITE } from "../../src/lib/site";

/**
 * The winter holiday banner (Founder 2026-11-15, variant B). The 2026 summer
 * banner reached review with a hand-written weekday that was wrong, so these
 * checks pin the DERIVED weekdays against the calendar and the date window
 * against concrete days, instead of trusting the ISO strings.
 */

let checks = 0;
function check(name: string, fn: () => void): void {
  fn();
  checks++;
  console.log(`ok - ${name}`);
}

check("weekdays are derived correctly", () => {
  assert.equal(shortLabel("2026-12-01"), "Di 1.12.");
  assert.equal(shortLabel("2026-12-24"), "Do 24.12.");
  assert.equal(shortLabel("2026-12-28"), "Mo 28.12.");
  assert.equal(shortLabel("2027-01-06"), "Mi 6.1.");
  assert.equal(shortLabel("2027-01-10"), "So 10.1.");
});

check("every December-group day is a Tuesday", () => {
  for (const d of HOLIDAY_DAYS.filter((x) => x.group === "december")) {
    assert.ok(shortLabel(d.date).startsWith("Di "), d.date);
  }
});

check("range rows read with a dash", () => {
  const rows = HOLIDAY_DAYS.filter((d) => d.until);
  assert.deepEqual(rows.map(dayLabel), ["Sa 26. – Mi 30.12.", "Do 31.12. + Fr 1.1.", "Sa 2. – So 10.1.", "Mo 11. – Di 19.1."]);
  assert.deepEqual(rows.map((r) => r.time), ["18:00–22:30", null, "18:00–22:30", null]);
});

check("2 to 10 Jan open every day, no rest days, the 6th named as the holiday it is (Founder 2026-12-26)", () => {
  const row = HOLIDAY_DAYS.find((d) => d.date === "2027-01-02");
  assert.ok(row);
  assert.equal(row.until, "2027-01-10");
  assert.match(row.holiday ?? "", /Heilige Drei Könige/);
});

check("closed days are exactly 24, 25, 31 Dec, 1 Jan and the 11–19 Jan holiday", () => {
  const closed = HOLIDAY_DAYS.filter((d) => d.time === null).map((d) => d.date);
  assert.deepEqual(closed, ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-11"]);
});

check("days are in calendar order without duplicates", () => {
  const dates = HOLIDAY_DAYS.map((d) => d.date);
  assert.deepEqual([...dates].sort(), dates);
  assert.equal(new Set(dates).size, dates.length);
});

check("regular week resumes on a Wednesday", () => {
  assert.equal(longLabel(REGULAR_FROM), "Mittwoch, 20. Januar");
  assert.equal(shortLabel(BANNER_HIDDEN_FROM), "Mi 20.1.");
});

check("window: visible now and through the closure, hidden from 20 Jan", () => {
  assert.equal(isHolidayBannerWindow("2026-11-15"), true);
  assert.equal(isHolidayBannerWindow("2027-01-19"), true);
  assert.equal(isHolidayBannerWindow("2027-01-20"), false);
});

check("past days drop out and emptied groups disappear", () => {
  assert.equal(upcomingGroups("2026-11-20").length, 3);
  const dec27 = upcomingGroups("2026-12-27");
  assert.deepEqual(dec27.map((g) => g.group.id), ["christmas", "january"]);
  assert.equal(dec27[0].days[0].date, "2026-12-26");
  // Two rows on each side of the tile (Founder 2026-12-26).
  assert.deepEqual(dec27.map((g) => g.days.length), [2, 2]);
  assert.equal(upcomingGroups("2027-01-01")[0].days[0].date, "2026-12-31");
  const jan4 = upcomingGroups("2027-01-04");
  assert.deepEqual(jan4.map((g) => g.group.id), ["january"]);
  assert.equal(jan4[0].days[0].date, "2027-01-02");
  // The range row stays visible through its last day.
  assert.equal(upcomingGroups("2027-01-10")[0].days[0].date, "2027-01-02");
  assert.equal(upcomingGroups("2027-01-15")[0].days[0].date, "2027-01-11");
  assert.equal(upcomingGroups("2027-01-20").length, 0);
});

check("Berlin day, not UTC: 23:30 UTC on 10 Jan is already 11 Jan in Berlin", () => {
  assert.equal(berlinToday(new Date("2027-01-10T23:30:00Z")), "2027-01-11");
  assert.equal(berlinToday(new Date("2027-01-10T22:30:00Z")), "2027-01-10");
});

check("strip summary only announces what is still ahead", () => {
  assert.equal(stripSummary("2026-11-15"), "24.–25.12., 31.12.–1.1. und 11.–19.1. geschlossen · im Dezember auch dienstags geöffnet");
  assert.equal(stripSummary("2026-12-26"), "31.12.–1.1. und 11.–19.1. geschlossen · im Dezember auch dienstags geöffnet");
  assert.equal(stripSummary("2026-12-30"), "31.12.–1.1. und 11.–19.1. geschlossen");
  assert.equal(stripSummary("2027-01-02"), "2.–10.1. täglich geöffnet · 11.–19.1. geschlossen");
  assert.equal(stripSummary("2027-01-07"), "2.–10.1. täglich geöffnet · 11.–19.1. geschlossen");
  assert.equal(stripSummary("2027-01-12"), "11.–19.1. geschlossen");
  assert.equal(stripSummary("2027-01-20"), null);
});

check("regular week: Wed to Sun evenings only, no Sunday afternoon (Founder 2026-12-26)", () => {
  assert.deepEqual(SITE.hours.map((h) => [h.days, h.time]), [["Mi - So", "18:00 - 22:30"], ["Mo + Di", "geschlossen"]]);
});

// These texts are written by hand, so they do not follow SITE.hours on their own.
check("no hand-written text promises an earlier Sunday", () => {
  const texts: [string, string][] = [
    ...FAQS.map((f): [string, string] => [f.question, f.answer]),
    ...["src/app/layout.tsx", "src/lib/search/index-data.ts"].map((p): [string, string] => [p, readFileSync(p, "utf8")]),
  ];
  for (const [where, text] of texts) assert.doesNotMatch(text, /12:00|sonntags durchgehend/i, where);
  assert.match(FAQS[0].answer, /Mittwoch bis Sonntag von 18:00 bis 22:30 Uhr/);
});

check("online orders start at 17:30, half an hour before the doors (Founder 2026-12-26)", () => {
  assert.equal(ORDERS_FROM, "17:30");
  const delivery = FAQS.find((f) => /Lieferung/.test(f.question));
  assert.match(delivery?.answer ?? "", /ab 17:30 Uhr/);
  assert.match(buildLlmsTxt("de"), /Online bestellen .*ab 17:30 Uhr/);
  assert.match(buildLlmsTxt("en"), /Order online .*from 17:30/);
});

check("26 Dec to 19 Jan: every day has a row, no gap a guest has to guess (Founder 2026-12-26)", () => {
  const covers = (iso: string) => HOLIDAY_DAYS.some((d) => d.date <= iso && iso <= (d.until ?? d.date));
  for (let t = Date.UTC(2026, 11, 26); t <= Date.UTC(2027, 0, 19); t += 86_400_000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    assert.ok(covers(iso), `${iso} has no row`);
  }
});

console.log(`\n${checks} checks passed`);
console.log(`${checks} passed, 0 failed`);
