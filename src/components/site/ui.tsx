import type { ReactNode } from "react";
import { PROJECT_STATUS_LABELS, type Project } from "@/lib/content/schema";

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-border py-14 sm:py-16">
      <h2 id={`${id}-title`} className="font-display text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Chips({ items, label }: { items: string[]; label?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={label}>
      {items.map((item) => (
        <li key={item} className="rounded-card border border-border px-2 py-0.5 text-xs text-muted">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function StatusBadge({ status }: { status: Project["status"] }) {
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${status === "live" ? "bg-accent" : "border border-muted"}`}
      />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

/** Plain text with paragraphs and line breaks kept. Content is never rendered as HTML. */
export function Prose({ text, className = "" }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim());
  return (
    <div className={`space-y-3 leading-relaxed ${className}`}>
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  );
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
