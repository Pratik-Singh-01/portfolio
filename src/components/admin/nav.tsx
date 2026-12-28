"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  { title: "Overview", links: [{ href: "/admin", label: "Dashboard" }] },
  {
    title: "Content",
    links: [
      { href: "/admin/profile", label: "Profile" },
      { href: "/admin/projects", label: "Projects" },
      { href: "/admin/hackathons", label: "Hackathons (SIH)" },
      { href: "/admin/skills", label: "Skills" },
      { href: "/admin/lists/achievements", label: "Achievements" },
      { href: "/admin/lists/clubs", label: "Clubs and leadership" },
      { href: "/admin/lists/ventures", label: "Entrepreneurship" },
      { href: "/admin/lists/sports", label: "Sports" },
      { href: "/admin/lists/hobbies", label: "Hobbies and passions" },
    ],
  },
  {
    title: "Site",
    links: [
      { href: "/admin/home", label: "Home page" },
      { href: "/admin/appearance", label: "Appearance" },
      { href: "/admin/extras", label: "Motion and extras" },
      { href: "/admin/backup", label: "Export and import" },
      { href: "/admin/password", label: "Change password" },
    ],
  },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="text-sm">
      <div className="flex gap-6 overflow-x-auto pb-2 md:block md:space-y-6 md:overflow-visible md:pb-0">
        {GROUPS.map((group) => (
          <div key={group.title} className="shrink-0">
            <p className="hidden px-2 text-xs font-medium uppercase tracking-wide text-muted md:block">{group.title}</p>
            <ul className="flex gap-1 md:mt-2 md:block md:space-y-0.5">
              {group.links.map((link) => {
                const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`block whitespace-nowrap rounded-card px-2 py-1.5 transition-colors ${
                        active ? "bg-surface font-medium text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
