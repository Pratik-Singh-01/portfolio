import { ActionForm } from "@/components/admin/action-form";
import { Button, Field, PageTitle, Panel, Select } from "@/components/admin/fields";
import { ImageUploader } from "@/components/admin/image-uploader";
import { RowActions } from "@/components/admin/row-actions";
import { requireSession } from "@/lib/auth/server";
import type { Hackathon, Project } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";
import { hackathonRowAction, saveHackathonAction, uploadHackathonPhotosAction, uploadHackathonSlidesAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Hackathons" };

export default async function HackathonsPage() {
  await requireSession();
  const { hackathons, projects } = await getDraftContent();
  return (
    <>
      <PageTitle
        title="Hackathons"
        description="Listed in the Hackathons section of the home page, in this order (oldest first reads best). Each entry with details gets its own page with the summary, photos and certificates, and the deck PDF shown inline; entries with only a name and year stay a short line. Linking a project links the two pages. Turn the section on or off under Home page."
      />
      <div className="max-w-3xl space-y-8">
        {hackathons.map((h, i) => (
          <Panel key={h.id}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">
                {h.name}
                {!h.visible && <span className="ml-2 text-xs font-normal text-muted">Hidden</span>}
              </h2>
              <RowActions action={hackathonRowAction} id={h.id} label={h.name} first={i === 0} last={i === hackathons.length - 1} visible={h.visible} />
            </div>
            <HackathonForm hackathon={h} projects={projects} />
            <ImageSection hackathon={h} field="slides" />
            <ImageSection hackathon={h} field="photos" />
          </Panel>
        ))}
        <Panel title="Add a hackathon">
          <HackathonForm projects={projects} />
        </Panel>
      </div>
    </>
  );
}

function ImageSection({ hackathon: h, field }: { hackathon: Hackathon; field: "slides" | "photos" }) {
  const images = h[field];
  const slides = field === "slides";
  return (
    <div className="mt-8 border-t border-border pt-6">
      <h3 className="mb-3 text-sm font-semibold">
        {slides ? "Upload deck slide images (only shown when there is no deck PDF)" : "Upload photos and certificates"} ({images.length} of 20)
      </h3>
      {images.length > 0 && (
        <ol className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {images.map((s, n) => (
            <li key={s.url + n}>
              <a href={s.url} target="_blank" rel="noreferrer" className={`block overflow-hidden rounded-card border border-border hover:border-fg ${slides ? "aspect-video" : "aspect-square"}`} title={s.caption}>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                <img src={s.url} alt="" loading="lazy" className="size-full object-cover" />
              </a>
            </li>
          ))}
        </ol>
      )}
      <ImageUploader
        targetId={h.id}
        idPrefix={`up-${field}-${h.id}`}
        action={slides ? uploadHackathonSlidesAction : uploadHackathonPhotosAction}
        remaining={20 - images.length}
        limit={20}
      />
      <p className="mt-2 text-xs text-muted">
        {slides
          ? "With a deck PDF link above, the page shows the PDF and these images are not used. Without one, export the slides as PNG or JPEG (File → Download) and upload them here in order."
          : "Team photos, trophies, medals and certificates. Phone photos are scaled down automatically. Edit captions and order in the Photos box above."}
      </p>
    </div>
  );
}

function HackathonForm({ hackathon, projects }: { hackathon?: Hackathon; projects: Project[] }) {
  const p = hackathon?.id ?? "new-h";
  return (
    <ActionForm action={saveHackathonAction} resetKey={JSON.stringify(hackathon ?? null)} resetOnSuccess={!hackathon} className="space-y-4">
      <input type="hidden" name="id" value={hackathon?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem_10rem]">
        <Field idPrefix={p} label="Name" name="name" defaultValue={hackathon?.name} required maxLength={120} placeholder="Smart India Hackathon 2025" />
        <Field idPrefix={p} label="Year" name="year" defaultValue={hackathon?.year} maxLength={20} />
        <Field idPrefix={p} label="Result" name="result" defaultValue={hackathon?.result} maxLength={80} placeholder="Winner, Finalist, Participant…" />
      </div>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <Field idPrefix={p} label="Problem statement ID" name="problemId" defaultValue={hackathon?.problemId} maxLength={40} />
        <Field idPrefix={p} label="Problem statement title" name="problemTitle" defaultValue={hackathon?.problemTitle} maxLength={200} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field idPrefix={p} label="Theme or track" name="theme" defaultValue={hackathon?.theme} maxLength={120} />
        <Field idPrefix={p} label="Team" name="team" defaultValue={hackathon?.team} maxLength={120} placeholder="Phoenix101 (Team ID 83730)" />
      </div>
      <Field idPrefix={p} label="Summary" name="summary" defaultValue={hackathon?.summary} maxLength={1500} rows={5} hint="Plain text. A blank line starts a new paragraph." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          idPrefix={p}
          label="Project built for it"
          name="projectSlug"
          defaultValue={hackathon?.projectSlug ?? ""}
          options={[{ value: "", label: "None" }, ...projects.map((pr) => ({ value: pr.slug, label: pr.title }))]}
          hint="Links the two both ways."
        />
        <Field idPrefix={p} label="Deck PDF link" name="deckUrl" defaultValue={hackathon?.deckUrl} maxLength={500} hint="https://… (e.g. Google Drive) or a /decks/… file. Optional." />
      </div>
      {hackathon && (
        <Field
          idPrefix={p}
          label="Slides"
          name="slides"
          defaultValue={hackathon.slides.map((s) => `${s.url} | ${s.caption}`).join("\n")}
          rows={Math.min(12, Math.max(3, hackathon.slides.length + 1))}
          hint="One per line: image-url | caption. Reorder or delete lines here; upload new slides below."
        />
      )}
      {hackathon && (
        <Field
          idPrefix={p}
          label="Photos and certificates"
          name="photos"
          defaultValue={hackathon.photos.map((s) => `${s.url} | ${s.caption}`).join("\n")}
          rows={Math.min(12, Math.max(3, hackathon.photos.length + 1))}
          hint="One per line: image-url | caption. Reorder or delete lines here; upload new photos below."
        />
      )}
      <Button variant={hackathon ? "secondary" : "primary"}>{hackathon ? "Save" : "Add hackathon"}</Button>
    </ActionForm>
  );
}
