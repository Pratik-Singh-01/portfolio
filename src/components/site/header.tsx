"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ThemeToggle } from "./theme-toggle";

/** anchor: section id on the home page (if shown there); route: page to use elsewhere. */
const noopSubscribe = () => () => {};

export type NavItem = { id: string; label: string; anchor?: string; route?: string };

/** Sticky header: section links with scroll-spy on the home page, mobile drawer, scroll progress, Edit pill. */
export function SiteHeader({ name, basePath, items }: { name: string; basePath: string; items: NavItem[] }) {
  const pathname = usePathname();
  const home = basePath || "/";
  const onHome = pathname === home;
  const [active, setActive] = useState<string>("hero");
  // Show the Edit pill only for a logged-in admin (UI hint cookie; the admin area checks the real session).
  const isAdmin = useSyncExternalStore(
    noopSubscribe,
    () => document.cookie.split("; ").includes("ps_admin_hint=1"),
    () => false,
  );
  const progressRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);

  // Scroll progress bar.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // Highlight the section currently in view (home page only).
  useEffect(() => {
    if (!onHome) return;
    const sections = items
      .map((item) => (item.anchor ? document.getElementById(item.anchor) : null))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [onHome, items]);

  const hrefFor = (item: NavItem) => {
    if (onHome && item.anchor) return `#${item.anchor}`;
    if (item.route === "/") return home;
    if (item.route) return `${basePath}${item.route}`;
    return `${basePath}/#${item.anchor}`;
  };
  const isCurrent = (item: NavItem) =>
    onHome
      ? !!item.anchor && active === item.anchor
      : !!item.route && item.route !== "/" && pathname.startsWith(`${basePath}${item.route}`);

  const closeDrawer = () => drawerRef.current?.close();

  const links = (mobile: boolean) =>
    items.map((item) => {
      const current = isCurrent(item);
      return (
        <li key={item.id}>
          <Link
            href={hrefFor(item)}
            onClick={mobile ? closeDrawer : undefined}
            aria-current={current ? (onHome ? "location" : "page") : undefined}
            className={
              mobile
                ? `block rounded-card px-3 py-3 text-lg ${current ? "bg-accent-soft text-accent" : "hover:bg-accent-softer"}`
                : `relative rounded-card px-2.5 py-1.5 transition-colors ${current ? "text-accent" : "text-muted hover:text-fg"}`
            }
          >
            {item.label}
            {!mobile && current && <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-[13px] h-0.5 rounded-full bg-accent" />}
          </Link>
        </li>
      );
    });

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95">
      <div ref={progressRef} aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-accent" />
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
        <Link href={home} className="group flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-card bg-accent text-sm text-on-accent transition-transform group-hover:-rotate-6">
            {name
              .split(/\s+/)
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
          </span>
          <span>{name}</span>
        </Link>
        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 text-sm">{links(false)}</ul>
          </nav>
          {isAdmin && (
            <Link href="/admin" className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent hover:bg-accent hover:text-on-accent">
              Edit
            </Link>
          )}
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-card border border-border lg:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => drawerRef.current?.showModal()}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>
      <dialog
        ref={drawerRef}
        className="drawer"
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === drawerRef.current) closeDrawer(); // click on the backdrop
        }}
      >
        <div className="flex h-full flex-col p-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-semibold">Menu</span>
            <button type="button" onClick={closeDrawer} className="inline-flex size-9 items-center justify-center rounded-card border border-border" aria-label="Close menu">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Main" className="mt-6">
            <ul className="space-y-1">{links(true)}</ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
