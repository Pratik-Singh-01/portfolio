import { ActionForm } from "@/components/admin/action-form";
import { Button, PageTitle, Panel } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { getEditorState } from "@/lib/content/store";
import { mediaStats, referencedMediaIds } from "@/lib/media";
import { deleteUnusedMediaAction, importAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Export and import" };

export default async function BackupPage() {
  await requireSession();
  const [state, media] = await Promise.all([getEditorState(), mediaStats()]);
  const used = referencedMediaIds(state.draft, state.published);
  const unused = media.ids.filter((id) => !used.has(id)).length;
  return (
    <>
      <PageTitle title="Export and import" description="Keep a backup of all your content as one JSON file." />
      <div className="max-w-2xl space-y-6">
        <Panel title="Export">
          <p className="text-sm text-muted">
            Downloads your draft and the live content in one file. Uploaded images are not inside it: they stay in the database and the
            backup links to them.
          </p>
          <a href="/admin/export" download className="mt-4 inline-flex h-9 items-center rounded-card bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90">
            Download backup
          </a>
        </Panel>
        <Panel title="Import">
          <p className="text-sm text-muted">
            Replaces your <strong>draft</strong> with the file’s content after validating it. The live site does not change until you publish.
          </p>
          <ActionForm
            action={importAction}
            resetOnSuccess
            confirm={{ "*": "Replace your current draft with this file?" }}
            className="mt-4 space-y-4"
          >
            <div>
              <label htmlFor="file" className="block text-sm font-medium">
                Backup file (.json)
              </label>
              <input id="file" name="file" type="file" accept="application/json,.json" required className="mt-1 block text-sm file:mr-3 file:rounded-card file:border file:border-border file:bg-bg file:px-3 file:py-1.5 file:text-sm file:text-fg" />
            </div>
            <Button variant="secondary">Import into draft</Button>
          </ActionForm>
        </Panel>
        <Panel title="Uploaded images">
          <p className="text-sm text-muted">
            {media.count} uploaded image{media.count === 1 ? "" : "s"}, {(media.bytes / 1024 / 1024).toFixed(1)} MB in the database.{" "}
            {unused === 0
              ? "All of them are in use."
              : `${unused} ${unused === 1 ? "is" : "are"} used by neither the draft nor the live site (for example, removed from a gallery).`}
          </p>
          {unused > 0 && (
            <ActionForm
              action={deleteUnusedMediaAction}
              confirm={{ "*": `Delete ${unused} unused image${unused === 1 ? "" : "s"} for good? Backups that still link to them will show broken images.` }}
              className="mt-4"
            >
              <Button variant="danger">Delete unused images</Button>
            </ActionForm>
          )}
        </Panel>
      </div>
    </>
  );
}
