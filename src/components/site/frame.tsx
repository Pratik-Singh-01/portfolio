import Link from "next/link";
import { cacheLife } from "next/cache";
import type { ReactNode } from "react";
import { darkModeAccent } from "@/lib/color";
import { SECTION_LABELS, type Appearance, type SectionKey } from "@/lib/content/schema";
import { ThemeToggle } from "./theme-toggle";

const NAV_LABELS: Partial<Record<SectionKey, string>> = { clubs: "Leadership" };

type FrameProps = {
  appearance: Appearance;
  name: string;
  /** "" for the public site, "/preview" when an admin previews the draft. */
  basePath: string;
  /** Sections to list in the header navigation (home page only). */
  nav?: SectionKey[];
  banner?: ReactNode;
  children: ReactNode;
};

/** Wraps a page with the chosen appearance, header and footer. */
export function SiteFrame({ appearance, name, basePath, nav = [], banner, children }: FrameProps) {
  const home = basePath || "/";
  const navItems = nav.filter((key) => key !== "hero");
  return (
    <div
      className="site flex min-h-dvh flex-col"
      data-font={appearance.font}
      data-radius={appearance.radius}
      style={
        {
          "--accent-light": appearance.accent,
          "--accent-dark": darkModeAccent(appearance.accent),
        } as React.CSSProperties
      }
    >
      <a
        href="#main"
        className="sr-only z-50 rounded-card bg-accent px-3 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      {banner}
      <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-5">
          <Link href={home} className="font-display text-lg font-semibold tracking-tight">
            {name}
          </Link>
          <div className="flex items-center gap-1">
            {navItems.length > 0 && (
              <nav aria-label="Sections" className="hidden md:block">
                <ul className="flex items-center gap-1 text-sm text-muted">
                  {navItems.map((key) => (
                    <li key={key}>
                      <a href={`#${key}`} className="rounded-card px-2 py-1.5 transition-colors hover:text-fg">
                        {NAV_LABELS[key] ?? SECTION_LABELS[key]}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5">
        {children}
      </main>
      <Footer name={name} />
    </div>
  );
}

async function Footer({ name }: { name: string }) {
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-3xl px-5 py-8 text-sm text-muted">
        © {year} {name}
      </div>
    </footer>
  );
}
