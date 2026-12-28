import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Button, Checkbox, Field, PageTitle, Panel, Select } from "@/components/admin/fields";
import { ImageUploader } from "@/components/admin/image-uploader";
import { RowActions } from "@/components/admin/row-actions";
import { requireSession } from "@/lib/auth/server";
import { formatLinkLines } from "@/lib/content/form";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, SNIPPET_KINDS, SNIPPET_KIND_LABELS, type Project, type Snippet } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";
import { saveProjectAction, saveSnippetAction, snippetRowAction, uploadProjectImagesAction } from "../../../actions";

export const instant = false;
export const metadata = { title: "Edit project" };

const EMPTY: Project = {
  id: "",
  slug: "",
  title: "",
  context: "",
  summary: "",
  description: "",
  role: "",
  note: "",
  stack: [],
  repoUrl: "",
  repoPublic: true,
  links: [],
  tags: [],
  problem: "",
  challenges: "",
  gallery: [],
  snippets: [],
  status: "",
  featured: false,
  visible: true,
};

export default async function ProjectEditorPage({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  await requireSession();
  const { id } = await params;
  const { created } = await searchParams;
  const { projects } = await getDraftContent();
  const isNew = id === "new";
  const project = isNew ? EMPTY : projects.find((p) => p.id === id);
  if (!project) notFound();

  return (
    <>
      <Link href="/admin/projects" className="text-sm text-muted hover:text-fg">
        ← All projects
      </Link>
      <div className="mt-4">
        <PageTitle title={isNew ? "Add project" : project.title} description="Empty fields are hidden on the project page." />
      </div>
      {created && (
        <p role="status" className="mb-6 rounded-card border border-emerald-700/40 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-300">
          Project added to your draft.
        </p>
      )}
      <ActionForm action={saveProjectAction} resetKey={JSON.stringify(project)} className="max-w-2xl space-y-5">
        <input type="hidden" name="id" value={project.id} />
        <Field label="Title" name="title" defaultValue={project.title} required maxLength={100} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slug" name="slug" defaultValue={project.slug} maxLength={80} hint="Used in the URL. Leave empty to create it from the title." />
          <Field label="Context" name="context" defaultValue={project.context} maxLength={120} placeholder="Capstone project, team of 4" hint="Small line above the title." />
        </div>
        <Field label="One-line summary" name="summary" defaultValue={project.summary} maxLength={300} />
        <Field label="Problem" name="problem" defaultValue={project.problem} maxLength={2000} rows={3} hint="Case study section. Hidden until filled." />
        <Field label="What I built" name="description" defaultValue={project.description} maxLength={4000} rows={6} hint="Plain text. A blank line starts a new paragraph." />
        <Field label="My role" name="role" defaultValue={project.role} maxLength={500} rows={3} hint="Hidden on the site until you fill it in." />
        <Field label="Honest note" name="note" defaultValue={project.note} maxLength={500} rows={2} hint="Shown as a highlighted note, e.g. limitations or validation status." />
        <Field label="Challenges and what I learned" name="challenges" defaultValue={project.challenges} maxLength={3000} rows={4} hint="Case study section. Hidden until filled." />
        <Field label="Tags" name="tags" defaultValue={project.tags.join(", ")} maxLength={300} hint="Comma separated. Used as filters on /projects, e.g. Backend, AI/ML, Data, Full-stack, Hackathon." />
        <Field label="Stack" name="stack" defaultValue={project.stack.join(", ")} maxLength={1500} hint="Comma separated, e.g. Next.js, FastAPI, PostgreSQL." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Repository URL" name="repoUrl" type="url" defaultValue={project.repoUrl} maxLength={500} />
          <div className="sm:pt-7">
            <Checkbox label="Repository is public" name="repoPublic" defaultChecked={project.repoPublic} hint="The repository link is shown only when this is ticked." />
          </div>
        </div>
        <Field
          label="Other links"
          name="links"
          defaultValue={formatLinkLines(project.links)}
          rows={3}
          hint="One per line: Label | https://…  A line with only a label stays hidden until you add the URL."
        />
        <Field
          label="Screenshot gallery"
          name="gallery"
          defaultValue={project.gallery.map((g) => `${g.url} | ${g.caption}`).join("\n")}
          rows={Math.min(12, Math.max(3, project.gallery.length + 1))}
          hint={
            <>
              One per line: <code>image-url | caption</code>. Reorder lines to reorder images, delete a line to remove one.
              {!isNew && " Upload new images below; they are added here."} URLs may be https://…, an uploaded /media/… path, or a /shots/… file
              in the repository. The first image is the cover on the case study page.
            </>
          }
        />
        <Select
          label="Status"
          name="status"
          defaultValue={project.status}
          options={PROJECT_STATUSES.map((s) => ({ value: s, label: PROJECT_STATUS_LABELS[s] }))}
          hint="“Not set” shows no status badge."
        />
        <div className="space-y-3">
          <Checkbox label="Featured (large card on the home page)" name="featured" defaultChecked={project.featured} />
          <Checkbox label="Visible on the site" name="visible" defaultChecked={project.visible} />
        </div>
        <Button>{isNew ? "Add project" : "Save project"}</Button>
      </ActionForm>

      {isNew ? (
        <p className="mt-10 max-w-2xl text-sm text-muted">Save the project first, then you can upload screenshots and add output snippets.</p>
      ) : (
        <div className="mt-12 max-w-3xl space-y-8">
          <Panel title={`Screenshots (${project.gallery.length} of 16)`}>
            {project.gallery.length > 0 ? (
              <ol className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {project.gallery.map((img, i) => (
                  <li key={img.url + i} className="text-xs">
                    <a href={img.url} target="_blank" rel="noreferrer" className="block aspect-video overflow-hidden rounded-card border border-border bg-surface hover:border-fg">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary URLs */}
                      <img src={img.url} alt="" loading="lazy" className="size-full object-cover object-top" />
                    </a>
                    <p className="mt-1 line-clamp-2 text-muted">
                      {i + 1}. {img.caption || <em>No caption</em>}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mb-6 text-sm text-muted">No screenshots yet.</p>
            )}
            <ImageUploader targetId={project.id} action={uploadProjectImagesAction} remaining={16 - project.gallery.length} />
          </Panel>

          <Panel title={`Output snippets (${project.snippets.length} of 8)`}>
            <p className="-mt-2 mb-5 text-sm text-muted">
              Real output shown on the case study: a database query and its result, a test run, an API response. Paste it as plain text;
              spacing is kept exactly.
            </p>
            <div className="space-y-6">
              {project.snippets.map((snippet, i) => (
                <div key={snippet.id} className="rounded-card border border-border p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {i + 1}. {snippet.title}
                    </p>
                    <RowActions
                      action={snippetRowAction}
                      id={snippet.id}
                      label={snippet.title}
                      first={i === 0}
                      last={i === project.snippets.length - 1}
                      extraFields={{ projectId: project.id }}
                    />
                  </div>
                  <SnippetForm projectId={project.id} snippet={snippet} />
                </div>
              ))}
              {project.snippets.length < 8 && (
                <div className="rounded-card border border-dashed border-border p-4">
                  <p className="mb-3 text-sm font-medium">Add a snippet</p>
                  <SnippetForm projectId={project.id} />
                </div>
              )}
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}

function SnippetForm({ projectId, snippet }: { projectId: string; snippet?: Snippet }) {
  const prefix = snippet?.id ?? "new-snippet";
  return (
    <ActionForm action={saveSnippetAction} resetKey={JSON.stringify(snippet ?? null)} resetOnSuccess={!snippet} className="space-y-4">
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="snippetId" value={snippet?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
        <Field idPrefix={prefix} label="Title" name="title" defaultValue={snippet?.title} required maxLength={100} placeholder="Every prediction is logged" />
        <Select
          idPrefix={prefix}
          label="Type"
          name="kind"
          defaultValue={snippet?.kind ?? "sql"}
          options={SNIPPET_KINDS.map((k) => ({ value: k, label: SNIPPET_KIND_LABELS[k] }))}
        />
      </div>
      <div>
        <label htmlFor={`${prefix}-content`} className="block text-sm font-medium">
          Output <span className="text-muted">(required)</span>
        </label>
        <textarea
          id={`${prefix}-content`}
          name="content"
          defaultValue={snippet?.content}
          required
          maxLength={8000}
          rows={snippet ? Math.min(18, Math.max(6, snippet.content.split("\n").length + 1)) : 8}
          spellCheck={false}
          wrap="off"
          placeholder={"> SELECT status, count(*) FROM orders GROUP BY status;\n\nstatus  | count\n--------+------\npaid    | 42"}
          className="mt-1 block w-full overflow-x-auto rounded-card border border-border bg-bg px-3 py-2 font-mono text-xs leading-relaxed text-fg focus:border-fg focus:outline-none"
        />
      </div>
      <Field idPrefix={prefix} label="Caption" name="caption" defaultValue={snippet?.caption} maxLength={300} hint="Optional: what the reader is looking at, e.g. where the data came from." />
      <Button variant={snippet ? "secondary" : "primary"}>{snippet ? "Save snippet" : "Add snippet"}</Button>
    </ActionForm>
  );
}
