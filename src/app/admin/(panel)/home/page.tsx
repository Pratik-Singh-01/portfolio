import { ActionForm } from "@/components/admin/action-form";
import { Button, Field, PageTitle, Panel } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { formatLinkLines } from "@/lib/content/form";
import { SECTION_LABELS } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";
import { saveHomeAction, sectionRowAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Home page" };

const small =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-card border border-border px-2 text-xs transition-colors hover:border-fg disabled:opacity-40";

export default async function HomeControlPage() {
  await requireSession();
  const { home, projects } = await getDraftContent();
  return (
    <>
      <PageTitle title="Home page" description="Choose which sections appear and in what order, the hero buttons, the “Currently” line and the featured projects." />
      <div className="space-y-6">
        <Panel title="Sections">
          <p className="mb-3 text-xs text-muted">A section with no visible items is hidden automatically, even when switched on.</p>
          <ol className="divide-y divide-border rounded-card border border-border">
            {home.sections.map((section, index) => {
              const label = SECTION_LABELS[section.key];
              return (
                <li key={section.key} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <span className={section.enabled ? "" : "text-muted line-through"}>
                    {index + 1}. {label}
                  </span>
                  <ActionForm action={sectionRowAction} quiet className="flex items-center gap-1.5" aria-label={`Actions for ${label}`}>
                    <input type="hidden" name="key" value={section.key} />
                    <button type="submit" name="intent" value="up" disabled={index === 0} className={small} aria-label={`Move ${label} up`}>
                      ↑
                    </button>
                    <button type="submit" name="intent" value="down" disabled={index === home.sections.length - 1} className={small} aria-label={`Move ${label} down`}>
                      ↓
                    </button>
                    <button type="submit" name="intent" value="toggle" className={small} aria-pressed={section.enabled} aria-label={`${section.enabled ? "Turn off" : "Turn on"} ${label}`}>
                      {section.enabled ? "On" : "Off"}
                    </button>
                  </ActionForm>
                </li>
              );
            })}
          </ol>
        </Panel>

        <Panel title="Hero and featured projects">
          <ActionForm action={saveHomeAction} resetKey={JSON.stringify({ home, f: projects.map((p) => p.featured) })} className="space-y-5">
            <Field
              label="Currently"
              name="currently"
              defaultValue={home.currently}
              maxLength={200}
              placeholder="e.g. what you are building or learning right now"
              hint="One line under the hero buttons. Hidden while empty."
            />
            <Field
              label="Rotating hero phrases"
              name="phrases"
              defaultValue={home.phrases.join("\n")}
              rows={4}
              hint="One per line, completing “Pratik …”, e.g. builds backends. Static when visitors prefer reduced motion."
            />
            <Field
              label="Stats strip"
              name="stats"
              defaultValue={home.stats.map((s) => `${s.label} | ${s.value} | ${s.suffix}`).join("\n")}
              rows={3}
              hint="Up to 4, one per line: Label | number | suffix (e.g. LeetCode problems | 150 | +). Turn the strip on or off in Sections above."
            />
            <Field
              label="Hero buttons"
              name="heroButtons"
              defaultValue={formatLinkLines(home.heroButtons)}
              rows={3}
              hint="Up to 3, one per line: Label | #section (or /path, mailto: or https://…). The first one is the main button."
            />
            <fieldset>
              <legend className="text-sm font-medium">Featured projects</legend>
              <div className="mt-2 space-y-2">
                {projects.map((project) => (
                  <label key={project.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="featured" value={project.id} defaultChecked={project.featured} className="size-4 accent-[var(--accent)]" />
                    {project.title}
                    {!project.visible && <span className="text-xs text-muted">(hidden)</span>}
                  </label>
                ))}
              </div>
            </fieldset>
            <Button>Save</Button>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
