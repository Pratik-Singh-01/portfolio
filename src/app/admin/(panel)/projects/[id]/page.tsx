import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Button, Checkbox, Field, PageTitle, Select } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { formatLinkLines } from "@/lib/content/form";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, type Project } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";
import { saveProjectAction } from "../../../actions";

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
          rows={3}
          hint="One per line: https://image-url | caption. Opens in a lightbox on the case study page."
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
    </>
  );
}
