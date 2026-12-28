import Link from "next/link";
import { cacheLife } from "next/cache";
import type { ReactNode } from "react";
import { darkModeAccent } from "@/lib/color";
import type { Content } from "@/lib/content/schema";
import { publicView } from "@/lib/site";
import { SiteExtras } from "./extras";
import { SiteHeader, type NavItem } from "./header";
import { AnimationsProvider, RevealObserver } from "./motion";
import { ExternalLink } from "./ui";

/** Wraps every public page (and the draft preview): appearance, header, footer, extras. */
export function SiteFrame({ content, basePath, banner, children }: { content: Content; basePath: string; banner?: ReactNode; children: ReactNode }) {
  const view = publicView(content);
  const on = (key: (typeof view.sections)[number]) => view.sections.includes(key);
  const items: NavItem[] = [
    { id: "home", label: "Home", anchor: "hero", route: "/" },
    { id: "projects", label: "Projects", anchor: on("projects") ? "projects" : undefined, route: "/projects" },
    ...(on("hackathons") ? [{ id: "hackathons", label: "Hackathons", anchor: "hackathons" }] : []),
    ...(on("skills") ? [{ id: "skills", label: "Skills", anchor: "skills" }] : []),
    { id: "journey", label: "Journey", anchor: on("achievements") ? "journey" : undefined, route: "/journey" },
    ...(on("beyond") ? [{ id: "beyond", label: "Beyond code", anchor: "beyond" }] : []),
    { id: "contact", label: "Contact", anchor: on("contact") ? "contact" : undefined, route: "/contact" },
  ];
  const { appearance, profile } = view;

  return (
    <AnimationsProvider enabled={content.features.animations}>
      <div
        className="site flex min-h-dvh flex-col overflow-x-clip"
        data-font={appearance.font}
        data-radius={appearance.radius}
        data-animations={content.features.animations ? "on" : "off"}
        style={{ "--accent-light": appearance.accent, "--accent-dark": darkModeAccent(appearance.accent) } as React.CSSProperties}
      >
        <a href="#main" className="sr-only z-50 rounded-card bg-accent px-3 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to content
        </a>
        {banner}
        <SiteHeader name={profile.name} basePath={basePath} items={items} />
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5">
          {children}
        </main>
        <Footer name={profile.name} basePath={basePath} links={profile.links} items={items} />
        <RevealObserver />
        <SiteExtras features={content.features} basePath={basePath} />
      </div>
    </AnimationsProvider>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

function Footer({ name, basePath, links, items }: { name: string; basePath: string; links: { label: string; url: string }[]; items: NavItem[] }) {
  const home = basePath || "/";
  return (
    <footer className="mt-16 border-t border-border bg-accent-softer">
      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 text-sm sm:grid-cols-[1fr_auto_auto]">
        <div>
          <p className="font-display text-base font-semibold">{name}</p>
          <p className="mt-1 text-muted">
            © <Year /> {name}
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.route === "/" ? home : item.route ? `${basePath}${item.route}` : `${basePath}/#${item.anchor}`}
                  className="text-muted hover:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {links.length > 0 && (
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.url}>
                <ExternalLink href={link.url} className="text-muted hover:text-accent">
                  {link.label} ↗
                </ExternalLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
