import Link from "next/link";
import { discardDraftAction, logoutAction, publishAction } from "@/app/admin/actions";
import { ActionForm } from "./action-form";
import { Button } from "./fields";

export function PublishBar({ hasUnpublishedChanges }: { hasUnpublishedChanges: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-2 text-sm text-muted">
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${hasUnpublishedChanges ? "bg-amber-500" : "bg-emerald-600"}`}
        />
        {hasUnpublishedChanges ? "Unpublished changes" : "Everything is live"}
      </span>
      <Link
        href="/preview"
        target="_blank"
        className="inline-flex h-9 items-center rounded-card border border-border px-4 text-sm font-medium hover:border-fg"
      >
        Preview draft<span className="sr-only"> (opens in a new tab)</span>
      </Link>
      <ActionForm action={publishAction} className="flex flex-wrap items-center" quiet={false}>
        <Button>Publish</Button>
      </ActionForm>
      {hasUnpublishedChanges && (
        <ActionForm
          action={discardDraftAction}
          confirm={{ "*": "Discard all unpublished changes? The draft will be reset to what is live now." }}
          className="flex flex-wrap items-center"
        >
          <Button variant="ghost">Discard changes</Button>
        </ActionForm>
      )}
      <ActionForm action={logoutAction} quiet className="flex items-center">
        <Button variant="ghost">Sign out</Button>
      </ActionForm>
    </div>
  );
}
