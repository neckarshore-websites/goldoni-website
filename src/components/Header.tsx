import Link from "next/link";
import { SITE } from "@/lib/site";
import { NavLinks } from "@/components/NavLinks";
import { PhoneIcon } from "@/components/PhoneIcon";
import { SpotifyLink } from "@/components/SpotifyLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchButton } from "@/components/search/SearchButton";

/**
 * Site Header — theme-fixed noir (espresso/black) in both light and dark.
 *
 * The shell of the site (Header + Footer-top + Footer-copyright) acts as
 * an editorial frame around the page; its colour identity does not flip
 * with the user's theme. Tokens come from globals.css `--color-noir-*`.
 *
 * Below 72rem (1152px): two rows, main nav plus a sub-nav of the page links.
 * From 72rem: one row with the links inline. The one row needs 1149px
 * (measured 2026-12-27); until then it started at 768px and pushed the page
 * up to 333px sideways on tablets. tests/e2e/page-width.spec.ts holds this.
 */
export function Header() {
  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor:
          "color-mix(in oklab, var(--color-noir-bg) 92%, transparent)",
        borderColor: "var(--color-noir-border)",
        color: "var(--color-noir-text)",
      }}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 min-[390px]:gap-4 min-[390px]:px-6 sm:px-12">
        {/* Logo / Wordmark with Salmon accent dot */}
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-xl tracking-tight sm:text-2xl"
          aria-label={`${SITE.name} — Startseite`}
        >
          <span
            aria-hidden
            className="inline-block h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
            style={{ backgroundColor: "var(--color-accent)" }}
          />
          <span style={{ color: "var(--color-noir-text)" }}>
            {SITE.name.replace("Ristorante ", "")}
          </span>
          <span
            className="hidden text-xs font-normal uppercase tracking-[0.2em] sm:inline"
            style={{
              color: "var(--color-noir-eyebrow)",
              fontFamily: "var(--font-sans)",
            }}
          >
            Ristorante
          </span>
        </Link>

        {/* Desktop nav — active link wears its brand colour as a pill. */}
        <NavLinks
          className="hidden items-center gap-2 min-[72rem]:flex"
          linkClassName="px-3 py-1.5 text-sm"
        />

        {/* Right cluster — order: Reservieren | Spotify | ThemeToggle (far right) */}
        <div className="flex items-center gap-1 min-[390px]:gap-2">
          {/* Mobile: phone-CTA (compact). Desktop: Reservieren-CTA. */}
          <a
            href={`tel:${SITE.phone}`}
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium md:hidden"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-blanc-bg)",
            }}
            aria-label={`Anrufen: ${SITE.phoneDisplay}`}
          >
            <PhoneIcon />
            <span>Anrufen</span>
          </a>
          <a
            href={`tel:${SITE.phone}`}
            className="hidden md:inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-blanc-bg)",
            }}
          >
            <PhoneIcon />
            <span>Reservieren</span>
          </a>

          {/* Site search — Cmd/Ctrl+K or click. Noir styling matches the header. */}
          <SearchButton />

          {/* Hausplaylist — monochrome by default, lights up Spotify-green on hover.
              Below 360px there is no room for it; the footer carries the same link. */}
          <SpotifyLink variant="icon" className="max-[359px]:hidden" />

          {/* ThemeToggle — always at the absolute far right */}
          <ThemeToggle />
        </div>
      </nav>

      {/* Mobile sub-nav — same brand-pill logic, smaller pills.
          The five links need about 490px, so on every phone the row scrolls;
          on a tablet it fits and stands centred.
          It starts at the first link: centred overflow cut "Wochenkarte" off
          on the left, where nobody can scroll to (agent-bridge#62). The auto
          margins centre the row again as soon as it fits. The scrollbar is
          hidden, so the fade on the right edge says that there is more; the
          end padding lets the last link scroll clear of it. */}
      <div
        className="border-t px-4 py-2 min-[72rem]:hidden"
        style={{ borderColor: "var(--color-noir-border)" }}
      >
        <NavLinks
          className="-mr-4 flex gap-2 overflow-x-auto pr-10 text-sm [-ms-overflow-style:none] [mask-image:linear-gradient(to_right,#000_calc(100%-2.5rem),transparent)] [scrollbar-width:none] min-[540px]:mr-0 min-[540px]:pr-0 min-[540px]:[mask-image:none] [&::-webkit-scrollbar]:hidden [&>li:first-child]:ml-auto [&>li:last-child]:mr-auto"
          linkClassName="inline-block px-2.5 py-1"
        />
      </div>
    </header>
  );
}
