"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

// Scroll reveals and page fades use a tiny IntersectionObserver + CSS so the home page
// ships no animation library. Motion is loaded only where it is needed (the animated
// filter grid on /projects).

const AnimationsContext = createContext(true);

export function AnimationsProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return <AnimationsContext value={enabled}>{children}</AnimationsContext>;
}

const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribeReduce(callback: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
}

/** True when animations are enabled in admin and the visitor does not prefer reduced motion. */
export function useAnimationsOn(): boolean {
  const reduce = usePrefersReducedMotion();
  return useContext(AnimationsContext) && !reduce;
}

/**
 * Watches every [data-reveal] element and marks it shown once it scrolls into view.
 * One observer for the whole page, re-scanned after client navigations.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const pending = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])");
    if (!pending.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.shown = "true";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    pending.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}

let firstRender = true;

/** Short fade between routes. The first page load is never animated, so first paint is not delayed. */
export function PageTransition({ children }: { children: ReactNode }) {
  const animate = !firstRender;
  useEffect(() => {
    firstRender = false;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
