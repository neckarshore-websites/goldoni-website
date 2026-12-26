import { Fragment } from "react";
import Link from "next/link";
import { ORDERS_FROM, SITE } from "@/lib/site";
import { SpotifyLink } from "@/components/SpotifyLink";
import { SocialIconLink } from "@/components/SocialIconLink";

/**
 * Footer — two stacked bands, theme-fixed (same in light + dark):
 *
 *   1. Noir top band — Adresse / Öffnungszeiten / Kontakt / Folgen
 *      Espresso bg, mozzarella text, parmigiano eyebrows.
 *
 *   2. Blanc legal row — Copyright + Impressum + Datenschutz
 *      Mozzarella bg, espresso text.
 *
 * Pairs with the Header (also noir) to give the site a consistent
 * editorial wrap regardless of which theme the visitor is in.
 */
export function Footer() {
  return (
    <footer>
      {/* === Noir top band ============================================ */}
      <div
        style={{
          backgroundColor: "var(--color-noir-bg)",
          color: "var(--color-noir-text)",
        }}
      >
        <div className="mx-auto max-w-6xl px-6 py-12 sm:px-12">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Address */}
            <div>
              <h3
                className="mb-3 text-xs font-medium uppercase tracking-[0.2em]"
                style={{ color: "var(--color-noir-eyebrow)" }}
              >
                Adresse
              </h3>
              <address
                className="not-italic"
                style={{ color: "var(--color-noir-text)" }}
              >
                {SITE.name}
                <br />
                {SITE.address.street}
                <br />
                {SITE.address.postalCode} {SITE.address.city}
              </address>
              <a
                href="https://maps.app.goo.gl/u3PAUvKHqcANve797"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm hover:underline"
                style={{ color: "var(--color-noir-text-muted)" }}
              >
                Route planen →
              </a>
            </div>

            {/* Hours */}
            <div>
              <h3
                className="mb-3 text-xs font-medium uppercase tracking-[0.2em]"
                style={{ color: "var(--color-noir-eyebrow)" }}
              >
                Öffnungszeiten
              </h3>
              {/* Day → times as a 2-column grid: days in an auto-width
                  column, time windows stacked in the second column. A day
                  with several windows (Sunday: lunch + dinner) keeps them
                  aligned under each other instead of overflowing the narrow
                  desktop footer column. <dl> is the semantically correct
                  shape for opening hours (term → description). Times split
                  on " & " from site.ts; each window is unbreakable. */}
              <dl
                className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1"
                style={{ color: "var(--color-noir-text)" }}
              >
                {SITE.hours.map((row) => {
                  const windows = row.time.split("&").map((w) => w.trim());
                  return (
                    <Fragment key={row.days}>
                      <dt className="whitespace-nowrap">{row.days}</dt>
                      <dd style={{ color: "var(--color-noir-text-muted)" }}>
                        {windows.map((w) => (
                          <span key={w} className="block whitespace-nowrap">
                            {w}
                          </span>
                        ))}
                      </dd>
                    </Fragment>
                  );
                })}
              </dl>
              <p
                className="mt-3 text-sm leading-snug"
                style={{ color: "var(--color-noir-text-muted)" }}
              >
                Online bestellen an Öffnungstagen ab {ORDERS_FROM} Uhr.
              </p>
              {/* Feiertags-Hinweis — aktuelle Zeiten immer auf Google Maps */}
              <p
                className="mt-3 text-sm leading-snug"
                style={{ color: "var(--color-noir-text-muted)" }}
              >
                An Feiertagen können die Zeiten abweichen.{" "}
                <a
                  href="https://maps.app.goo.gl/u3PAUvKHqcANve797"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline"
                  style={{ color: "var(--color-noir-text-muted)" }}
                >
                  Aktuelle Zeiten auf Google Maps
                </a>
              </p>
            </div>

            {/* Contact */}
            <div>
              <h3
                className="mb-3 text-xs font-medium uppercase tracking-[0.2em]"
                style={{ color: "var(--color-noir-eyebrow)" }}
              >
                Kontakt
              </h3>
              <ul className="space-y-1">
                <li>
                  <a
                    href={`tel:${SITE.phone}`}
                    className="hover:underline"
                    style={{ color: "var(--color-noir-text)" }}
                  >
                    {SITE.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={SITE.emailMailto}
                    className="hover:underline"
                    style={{ color: "var(--color-noir-text)" }}
                  >
                    {SITE.email}
                  </a>
                </li>
                <li>
                  <a
                    href="/kontakt"
                    className="hover:underline text-sm"
                    style={{ color: "var(--color-noir-text-muted)" }}
                  >
                    Kontaktformular →
                  </a>
                </li>
              </ul>
            </div>

            {/* External / Social */}
            <div>
              <h3
                className="mb-3 text-xs font-medium uppercase tracking-[0.2em]"
                style={{ color: "var(--color-noir-eyebrow)" }}
              >
                Folgen &amp; Bestellen
              </h3>
              <ul className="space-y-1">
                {SITE.delivery.map((partner) => (
                  <li key={partner.name}>
                    <a
                      href={partner.url}
                      target="_blank"
                      // `noopener` only, no `noreferrer` — ordering links must
                      // keep their Referer so the order can be credited to this
                      // website. Full reasoning in DeliveryBanner.tsx.
                      rel="noopener"
                      className="hover:underline"
                      style={{ color: "var(--color-noir-text)" }}
                    >
                      {/* "Lieferung via Wolt Storefront" would read as a
                          third-party courier, which is exactly what our own
                          ordering page is not. The wording follows the channel,
                          not the partner name. */}
                      {partner.channel === "own"
                        ? "Direkt bestellen"
                        : `Lieferung via ${partner.name}`}
                    </a>
                  </li>
                ))}
                <li>
                  {/* Facebook — icon mark + wordmark, monochrome, hover → Facebook blue */}
                  <SocialIconLink
                    platform="facebook"
                    href={SITE.social.facebook}
                  />
                </li>
                {SITE.social.instagram && (
                  <li>
                    {/* Instagram — only rendered once the URL is configured in site.ts */}
                    <SocialIconLink
                      platform="instagram"
                      href={SITE.social.instagram}
                    />
                  </li>
                )}
                <li>
                  {/* Hausplaylist — Spotify mark + wordmark, hover → Spotify green */}
                  <SpotifyLink variant="logo" />
                </li>
              </ul>

              {/* Internal — separated by hairline, muted styling */}
              <ul
                className="mt-4 space-y-1 border-t pt-4 text-sm"
                style={{ borderColor: "var(--color-noir-border)" }}
              >
                <li>
                  <Link
                    href="/style-guide"
                    className="hover:underline"
                    style={{ color: "var(--color-noir-text-muted)" }}
                  >
                    Style Guide{" "}
                    <span className="text-xs">(intern)</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/assets"
                    className="hover:underline"
                    style={{ color: "var(--color-noir-text-muted)" }}
                  >
                    Assets{" "}
                    <span className="text-xs">(intern)</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* === Blanc legal row ========================================== */}
      <div
        style={{
          backgroundColor: "var(--color-blanc-bg)",
          color: "var(--color-blanc-text-muted)",
          borderTop: "1px solid var(--color-blanc-border)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 text-sm sm:flex-row sm:px-12">
          <p>
            &copy; {new Date().getFullYear()} {SITE.name}
          </p>
          {/* Attribution — centred on desktop between © and legal links */}
          <p style={{ color: "var(--color-blanc-text-muted)" }}>
            Webseite by{" "}
            <a
              href="https://neckarshore.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: "var(--color-blanc-text-muted)" }}
            >
              neckarshore.ai
            </a>
          </p>
          <ul className="flex gap-6">
            <li>
              <Link
                href="/impressum"
                className="hover:underline"
                style={{ color: "var(--color-blanc-text-muted)" }}
              >
                Impressum
              </Link>
            </li>
            <li>
              <Link
                href="/datenschutz"
                className="hover:underline"
                style={{ color: "var(--color-blanc-text-muted)" }}
              >
                Datenschutz
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
