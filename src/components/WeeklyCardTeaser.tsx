import Link from "next/link";
import weeklyCard from "@/data/empfehlungskarte.json";
import { formatMenuDate, teaserDishes, type Menu } from "@/lib/menu";

const menu = weeklyCard as Menu;

/**
 * WeeklyCardTeaser — the weekly card on the homepage, directly after the hero
 * (agent-bridge#62). Date and dishes come from the file that feeds
 * /wochenkarte, so the teaser follows every new card by itself.
 *
 * NO PRICES, on purpose: on the card a price always stands next to the
 * allergen codes of its dish. Both belong together, and they are one tap away.
 *
 * Parmigiano cream on purpose as well: it sits between the dark hero photo and
 * the Marinara field of "Das Haus".
 */
export function WeeklyCardTeaser() {
  return (
    <section
      aria-labelledby="weekly-card-heading"
      className="px-6 py-14 sm:px-12 sm:py-20"
      style={{
        backgroundColor: "var(--color-bg-parmigiano)",
        color: "var(--color-text)",
      }}
    >
      <div className="mx-auto max-w-3xl text-center">
        <p
          className="mb-3 text-xs uppercase tracking-[0.25em]"
          style={{ color: "var(--color-brand-olive)" }}
        >
          Diese Woche
        </p>
        <h2
          id="weekly-card-heading"
          className="mb-2 text-3xl sm:text-4xl"
          style={{ color: "var(--color-heading-italian)" }}
        >
          Aktuelle Wochenkarte
        </h2>
        <p className="mb-8 text-sm" style={{ color: "var(--color-text-muted)" }}>
          Gültig ab {formatMenuDate(menu.updated)}
        </p>
        <ul className="mx-auto mb-8 max-w-xl space-y-5">
          {teaserDishes(menu).map((dish) => (
            <li key={dish.name}>
              <p
                className="text-lg leading-snug"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {dish.name}
              </p>
              {dish.description ? (
                <p
                  className="mt-1 text-sm"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {dish.description}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <Link
          href="/wochenkarte"
          className="inline-block rounded-md px-6 py-3 text-base font-medium transition-opacity hover:opacity-90"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "#FAFAFA",
          }}
        >
          Zur Wochenkarte &rarr;
        </Link>
      </div>
    </section>
  );
}
