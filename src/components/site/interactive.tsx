"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PROJECT_STATUS_LABELS, type Project } from "@/lib/content/schema";
import { useAnimationsOn } from "./motion";

// ---------------------------------------------------------------------------
// Hero: rotating phrases (static with reduced motion; never changes size)
// ---------------------------------------------------------------------------

export function Rotator({ prefix, phrases }: { prefix: string; phrases: string[] }) {
  const on = useAnimationsOn();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!on || paused || phrases.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % phrases.length), 2600);
    return () => clearInterval(timer);
  }, [on, paused, phrases.length]);

  if (phrases.length === 0) return null;
  return (
    <p
      className="mt-5 text-lg text-muted sm:text-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="sr-only">
        {prefix} {phrases.join(", ")}.
      </span>
      <span aria-hidden="true">
        {prefix}{" "}
        <span className="rotator font-medium text-accent">
          {phrases.map((phrase, i) => (
            <span key={phrase} data-active={i === (on ? index : 0)}>
              {phrase}
            </span>
          ))}
        </span>
      </span>
    </p>
  );
}

// ---------------------------------------------------------------------------
// Stats: count up when scrolled into view. The final value is server-rendered.
// ---------------------------------------------------------------------------

export function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const on = useAnimationsOn();

  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    // Only animate if the number starts off-screen, so nobody sees it jump back to 0.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.textContent = "0";
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1100);
        const eased = 1 - Math.pow(1 - t, 3); // ease-out
        el.textContent = Math.round(eased * value).toLocaleString("en-IN");
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value.toLocaleString("en-IN");
    };
  }, [on, value]);

  return (
    <span className="tabular-nums" style={{ display: "inline-block", minWidth: `${String(value).length}ch` }}>
      <span ref={ref}>{value.toLocaleString("en-IN")}</span>
      {suffix}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Skill → project highlighting
// ---------------------------------------------------------------------------

type HighlightState = { skill: string | null; setSkill: (s: string | null) => void };
const HighlightContext = createContext<HighlightState>({ skill: null, setSkill: () => {} });

export function HighlightProvider({ children }: { children: ReactNode }) {
  const [skill, setSkill] = useState<string | null>(null);
  const value = useMemo(() => ({ skill, setSkill }), [skill]);
  return <HighlightContext value={value}>{children}</HighlightContext>;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "");
export function usesSkill(stack: string[], skill: string | null) {
  if (!skill) return false;
  const target = norm(skill);
  return stack.some((item) => {
    const n = norm(item);
    return n === target || n.startsWith(target) || target.startsWith(n);
  });
}

export function SkillChips({ groups, projects }: { groups: { id: string; name: string; items: string[] }[]; projects: { title: string; stack: string[] }[] }) {
  const { skill, setSkill } = useContext(HighlightContext);
  const matches = skill ? projects.filter((p) => usesSkill(p.stack, skill)) : [];
  return (
    <div>
      <dl className="space-y-6">
        {groups.map((group) => (
          <div key={group.id} className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:gap-6">
            <dt className="pt-1 text-sm font-medium">{group.name}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => {
                  const pressed = skill === item;
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        aria-pressed={pressed}
                        onClick={() => setSkill(pressed ? null : item)}
                        className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                          pressed
                            ? "border-accent bg-accent text-on-accent"
                            : "border-accent-line/60 bg-accent-softer hover:border-accent hover:bg-accent-soft"
                        }`}
                      >
                        {item}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <p aria-live="polite" className="mt-5 min-h-6 text-sm text-muted">
        {skill &&
          (matches.length
            ? `${skill} is used in ${matches.map((p) => p.title).join(", ")}. Highlighted in Projects.`
            : `No listed project uses ${skill} yet.`)}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Project card
// ---------------------------------------------------------------------------

export type CardProject = Pick<Project, "id" | "slug" | "title" | "context" | "summary" | "stack" | "tags" | "status">;

export function ProjectCard({ project, href, large = false }: { project: CardProject; href: string; large?: boolean }) {
  const { skill } = useContext(HighlightContext);
  const glow = usesSkill(project.stack, skill);
  return (
    <article
      className={`group relative flex h-full flex-col rounded-card border bg-bg p-5 transition duration-200 ease-out hover:-translate-y-1 hover:border-accent hover:shadow-[0_8px_30px_-12px_var(--accent)] focus-within:-translate-y-1 focus-within:border-accent ${
        glow ? "border-accent shadow-[0_0_0_4px_var(--accent-soft)]" : "border-border"
      } ${large ? "sm:p-6" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        {project.context ? <p className="text-xs text-muted">{project.context}</p> : <span />}
        {project.status && (
          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">{PROJECT_STATUS_LABELS[project.status]}</span>
        )}
      </div>
      <h3 className={`mt-1 font-display font-semibold leading-snug ${large ? "text-xl" : "text-lg"}`}>
        <Link href={href} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none">
          {project.title}
        </Link>
      </h3>
      {project.summary && <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>}
      <div className="mt-auto space-y-4 pt-5">
        {project.stack.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label={`${project.title} stack`}>
            {project.stack.slice(0, large ? 7 : 5).map((s) => (
              <li
                key={s}
                className={`rounded-full px-2 py-0.5 text-xs ${usesSkill([s], skill) ? "bg-accent text-on-accent" : "bg-surface text-muted"}`}
              >
                {s}
              </li>
            ))}
          </ul>
        )}
        <p aria-hidden="true" className="flex items-center gap-1 text-sm font-medium text-accent">
          View case study
          <span className="inline-block -translate-x-1 opacity-0 transition duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100">
            →
          </span>
        </p>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Beyond code: flip card
// ---------------------------------------------------------------------------

export function FlipCard({ label, front, back, backLabel }: { label: string; front: ReactNode; back?: ReactNode; backLabel: string }) {
  const [flipped, setFlipped] = useState(false);
  const face = "flex h-full min-h-44 flex-col rounded-card border p-5";
  if (!back) {
    return (
      <div className={`${face} border-border bg-bg`}>
        <p className="text-xs font-medium uppercase tracking-wide text-accent">{label}</p>
        <div className="mt-3">{front}</div>
      </div>
    );
  }
  return (
    <div className="flip h-full" data-flipped={flipped}>
      <div className="flip-inner h-full">
        <div className={`flip-front ${face} border-border bg-bg`} aria-hidden={flipped}>
          <p className="text-xs font-medium uppercase tracking-wide text-accent">{label}</p>
          <div className="mt-3 flex-1">{front}</div>
          <button
            type="button"
            onClick={() => setFlipped(true)}
            tabIndex={flipped ? -1 : 0}
            aria-label={backLabel}
            className="mt-4 self-start text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Read more ↻
          </button>
        </div>
        <div className={`flip-back ${face} border-accent bg-accent-softer`} aria-hidden={!flipped}>
          <div className="flex-1 text-sm leading-relaxed">{back}</div>
          <button
            type="button"
            onClick={() => setFlipped(false)}
            tabIndex={flipped ? 0 : -1}
            aria-label={`Back to ${label}`}
            className="mt-4 self-start text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            ↺ Back
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Journey: expandable timeline item
// ---------------------------------------------------------------------------

export function TimelineItem({ id, when, title, subtitle, details }: { id: string; when: string; title: string; subtitle?: string; details: string[] }) {
  const [open, setOpen] = useState(false);
  const hasMore = details.some(Boolean);
  const panelId = `${id}-more`;
  return (
    <div className="relative pb-8 pl-7 last:pb-0">
      <span aria-hidden="true" className={`absolute -left-[7px] top-1.5 size-3.5 rounded-full border-2 border-bg ${open ? "bg-accent" : "bg-accent-line"}`} />
      {when && <p className="text-xs font-medium uppercase tracking-wide text-accent">{when}</p>}
      {hasMore ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="mt-0.5 flex w-full items-start justify-between gap-3 text-left font-medium hover:text-accent"
        >
          <span>{title}</span>
          <span aria-hidden="true" className={`mt-0.5 text-muted transition-transform ${open ? "rotate-45" : ""}`}>
            +
          </span>
        </button>
      ) : (
        <p className="mt-0.5 font-medium">{title}</p>
      )}
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      {hasMore && (
        <div id={panelId} className="expand" data-open={open} aria-hidden={!open}>
          <div>
            {details.filter(Boolean).map((d, i) => (
              <p key={i} className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                {d}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Case study gallery with lightbox (arrow keys, Escape)
// ---------------------------------------------------------------------------

/** `photos` crops thumbnails around the middle (people, trophies) instead of the top (screenshots, slides). */
export function Gallery({ images, title, cover = false, photos = false }: { images: { url: string; caption: string }[]; title: string; cover?: boolean; photos?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const step = (d: number) => setIndex((i) => (i + d + images.length) % images.length);
  const current = images[index];
  // With a cover, the first image is shown large and the rest as thumbnails.
  const first = cover ? images[0] : null;
  const thumbs = cover ? images.slice(1) : images;
  const offset = cover ? 1 : 0;

  return (
    <>
      {first && (
        <figure>
          <button
            type="button"
            onClick={() => open(0)}
            className="group block w-full overflow-hidden rounded-card border border-border bg-surface transition hover:border-accent"
            aria-label={`Open image 1${first.caption ? `: ${first.caption}` : ""}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs, sizes unknown */}
            <img src={first.url} alt="" decoding="async" fetchPriority="high" className="mx-auto max-h-[70vh] w-auto max-w-full object-contain" />
          </button>
          {first.caption && <figcaption className="mt-2 text-sm text-muted">{first.caption}</figcaption>}
        </figure>
      )}
      {thumbs.length > 0 && (
        <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 ${first ? "mt-4" : ""}`}>
          {thumbs.map((img, i) => (
            <li key={img.url + i}>
              <button
                type="button"
                onClick={() => open(i + offset)}
                className="block aspect-video w-full overflow-hidden rounded-card border border-border bg-surface transition hover:border-accent"
                aria-label={`Open image ${i + offset + 1}${img.caption ? `: ${img.caption}` : ""}`}
                title={img.caption || undefined}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided external URLs */}
                <img src={img.url} alt="" loading="lazy" decoding="async" width={640} height={360} className={`size-full object-cover ${photos ? "object-center" : "object-top"}`} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={`${title} screenshots`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {current && (
          <figure className="rounded-card bg-bg p-3 text-fg">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided external URLs */}
            <img src={current.url} alt={current.caption || `${title} screenshot ${index + 1}`} className="max-h-[75vh] w-full rounded-card object-contain" />
            <figcaption className="mt-3 flex items-center justify-between gap-3 text-sm">
              <span className="text-muted">
                {index + 1} / {images.length}
                {current.caption && ` · ${current.caption}`}
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => step(-1)} className="rounded-card border border-border px-3 py-1.5" aria-label="Previous image">
                  ←
                </button>
                <button type="button" onClick={() => step(1)} className="rounded-card border border-border px-3 py-1.5" aria-label="Next image">
                  →
                </button>
                <button type="button" onClick={() => dialogRef.current?.close()} className="rounded-card border border-border px-3 py-1.5" aria-label="Close">
                  ✕
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}

// ---------------------------------------------------------------------------
// Contact: copy email with a toast
// ---------------------------------------------------------------------------

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
          } catch {
            window.location.href = `mailto:${email}`;
          }
        }}
        className="inline-flex h-11 items-center gap-2 rounded-card border border-border px-5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V5a1 1 0 0 1 1-1h10" />
        </svg>
        Copy email
      </button>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {copied && <p className="rounded-full bg-fg px-4 py-2 text-sm text-bg shadow-lg">Copied {email}</p>}
      </div>
    </>
  );
}
