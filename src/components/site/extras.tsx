"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Features } from "@/lib/content/schema";
import { useAnimationsOn } from "./motion";
import { toggleTheme } from "./theme-toggle";

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

const SHORTCUTS = [
  ["g then p", "Go to projects"],
  ["t", "Toggle light / dark theme"],
  ["/", "Search projects"],
  ["?", "Show or hide this help"],
];

/** Keyboard shortcuts, the "?" help popover, the basketball easter egg and the cursor glow. */
export function SiteExtras({ features, basePath }: { features: Features; basePath: string }) {
  const router = useRouter();
  const animationsOn = useAnimationsOn();
  const [helpOpen, setHelpOpen] = useState(false);
  const [ball, setBall] = useState(0);
  const pendingG = useRef(0);
  const glowRef = useRef<HTMLDivElement>(null);
  const finePointer = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(pointer: fine)").matches,
    () => false,
  );
  const glow = features.cursorGlow && animationsOn && finePointer;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      if (event.key === "Escape") {
        setHelpOpen(false);
        return;
      }
      if (features.easterEgg && event.key === "b" && animationsOn) {
        setBall((n) => (n ? n : Date.now()));
        return;
      }
      if (!features.shortcuts) return;
      if (event.key === "g") {
        pendingG.current = Date.now();
        return;
      }
      if (event.key === "p" && Date.now() - pendingG.current < 1200) {
        pendingG.current = 0;
        router.push(`${basePath}/projects`);
      } else if (event.key === "t") {
        toggleTheme();
      } else if (event.key === "/") {
        event.preventDefault();
        const search = document.getElementById("project-search");
        if (search) search.focus();
        else router.push(`${basePath}/projects?search=1`);
      } else if (event.key === "?") {
        setHelpOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [features, animationsOn, router, basePath]);

  useEffect(() => {
    if (!ball) return;
    const timer = setTimeout(() => setBall(0), 2700);
    return () => clearTimeout(timer);
  }, [ball]);

  // Soft accent glow that follows the cursor (desktop pointers only).
  useEffect(() => {
    if (!glow) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          glowRef.current?.style.setProperty("--gx", `${x}px`);
          glowRef.current?.style.setProperty("--gy", `${y}px`);
        });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [glow]);

  return (
    <>
      {glow && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30"
          style={{
            background:
              "radial-gradient(500px circle at var(--gx, -999px) var(--gy, -999px), color-mix(in srgb, var(--accent) 10%, transparent), transparent 45%)",
          }}
        />
      )}
      {ball > 0 && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-3 z-50 overflow-hidden">
          <div className="ball-track w-12">
            <div className="ball">
              <svg viewBox="0 0 48 48" className="size-12">
                <circle cx="24" cy="24" r="22" fill="#ea7a1e" stroke="#7c2d12" strokeWidth="2" />
                <path d="M2 24h44M24 2v44M8 9c8 7 8 23 0 30M40 9c-8 7-8 23 0 30" fill="none" stroke="#7c2d12" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      )}
      {features.shortcuts && (
        <div className="fixed bottom-4 right-4 z-40 hidden md:block">
          {helpOpen && (
            <div role="dialog" aria-label="Keyboard shortcuts" className="mb-2 w-64 rounded-card border border-border bg-bg p-4 text-sm shadow-lg">
              <p className="font-medium">Keyboard shortcuts</p>
              <dl className="mt-3 space-y-2">
                {SHORTCUTS.map(([keys, label]) => (
                  <div key={keys} className="flex items-center justify-between gap-3">
                    <dt>
                      <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs">{keys}</kbd>
                    </dt>
                    <dd className="text-muted">{label}</dd>
                  </div>
                ))}
                {features.easterEgg && (
                  <div className="flex items-center justify-between gap-3">
                    <dt>
                      <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs">b</kbd>
                    </dt>
                    <dd className="text-muted">A small surprise</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
          <button
            type="button"
            onClick={() => setHelpOpen((open) => !open)}
            aria-expanded={helpOpen}
            aria-label="Keyboard shortcuts"
            className="ml-auto flex size-9 items-center justify-center rounded-full border border-border bg-bg text-sm font-medium text-muted shadow-sm hover:border-accent-line hover:text-accent"
          >
            ?
          </button>
        </div>
      )}
    </>
  );
}
