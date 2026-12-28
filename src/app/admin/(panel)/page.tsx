import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { Button, PageTitle, Panel } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { addBundledContent } from "@/lib/content/bundled";
import { getEditorState } from "@/lib/content/store";
import { addBundledContentAction } from "../actions";

export const instant = false;
export const metadata = { title: "Dashboard" };

function formatDate(date: Date | null) {
  return date ? date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "never";
}

export default async function DashboardPage() {
  await requireSession();
  const state = await getEditorState();
  const { draft } = state;

  // Placeholders from the brief that are still empty, so nothing is forgotten.
  const todo: { text: string; href: string }[] = [];
  if (!draft.home.currently) todo.push({ text: "The “Currently” line is empty (hidden on the site).", href: "/admin/home" });
  for (const p of draft.projects) {
    if (p.featured && !p.role) todo.push({ text: `${p.title}: “My role” is empty.`, href: `/admin/projects/${p.id}` });
    if (p.repoUrl && !p.repoPublic) todo.push({ text: `${p.title}: repository link is hidden until you mark the repo public.`, href: `/admin/projects/${p.id}` });
    for (const link of p.links) if (!link.url) todo.push({ text: `${p.title}: the “${link.label}” link has no URL yet.`, href: `/admin/projects/${p.id}` });
  }
  for (const g of draft.skills) {
    if (g.hiddenItems.length) todo.push({ text: `${g.name}: ${g.hiddenItems.join(", ")} hidden until you confirm.`, href: "/admin/skills" });
  }
  if (draft.clubs.length <= 1) todo.push({ text: "Clubs and leadership: add your other clubs.", href: "/admin/lists/clubs" });

  const missing = addBundledContent(structuredClone(draft));

  const counts = [
    { label: "Projects", value: draft.projects.length, href: "/admin/projects" },
    { label: "Skill groups", value: draft.skills.length, href: "/admin/skills" },
    { label: "Achievements", value: draft.achievements.length, href: "/admin/lists/achievements" },
    { label: "Clubs", value: draft.clubs.length, href: "/admin/lists/clubs" },
  ];

  return (
    <>
      <PageTitle
        title="Dashboard"
        description="Edits are saved as a draft. Use Preview draft to check them, then Publish to make them live."
      />
      <div className="space-y-6">
        {missing.length > 0 && (
          <Panel title="New screenshots, snippets and hackathon details are ready">
            <p className="text-sm text-muted">These shipped with the latest version of the site. Adding them only fills what is missing; nothing you wrote is changed.</p>
            <ul className="mt-3 list-disc space-y-0.5 pl-5 text-sm">
              {missing.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <ActionForm action={addBundledContentAction} className="mt-4">
              <Button>Add them to the draft</Button>
            </ActionForm>
          </Panel>
        )}
        <Panel title="Status">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Draft last saved</dt>
              <dd>{formatDate(state.draftUpdatedAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Live site last published</dt>
              <dd>{formatDate(state.publishedUpdatedAt)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm">
            {state.hasUnpublishedChanges
              ? "Your draft has changes that are not live yet."
              : "The live site matches your draft."}
          </p>
        </Panel>
        <div className="grid gap-4 sm:grid-cols-4">
          {counts.map((c) => (
            <Link key={c.label} href={c.href} className="rounded-card border border-border p-4 hover:border-fg">
              <p className="text-2xl font-semibold">{c.value}</p>
              <p className="text-sm text-muted">{c.label}</p>
            </Link>
          ))}
        </div>
        {todo.length > 0 && (
          <Panel title="Placeholders to fill in">
            <ul className="space-y-2 text-sm">
              {todo.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="underline decoration-border underline-offset-4 hover:decoration-fg">
                    {t.text}
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </>
  );
}
