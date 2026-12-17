import type { ActionResult } from "@/lib/action-result";
import { ActionForm } from "./action-form";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  id: string;
  label: string;
  first: boolean;
  last: boolean;
  visible?: boolean;
  featured?: boolean;
  extraFields?: Record<string, string>;
};

const small =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-card border border-border px-2 text-xs transition-colors hover:border-fg disabled:opacity-40 disabled:hover:border-border";

/** Up / down / show-hide / feature / delete buttons for one row of an ordered list. */
export function RowActions({ action, id, label, first, last, visible, featured, extraFields = {} }: Props) {
  return (
    <ActionForm
      action={action}
      quiet
      confirm={{ delete: `Delete “${label}” from your draft? You can still discard draft changes before publishing.` }}
      className="flex flex-wrap items-center gap-1.5"
      aria-label={`Actions for ${label}`}
    >
      <input type="hidden" name="id" value={id} />
      {Object.entries(extraFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" name="intent" value="up" disabled={first} className={small} aria-label={`Move ${label} up`} title="Move up">
        ↑
      </button>
      <button type="submit" name="intent" value="down" disabled={last} className={small} aria-label={`Move ${label} down`} title="Move down">
        ↓
      </button>
      {featured !== undefined && (
        <button type="submit" name="intent" value="featured" className={small} aria-pressed={featured} aria-label={`${featured ? "Unfeature" : "Feature"} ${label}`}>
          {featured ? "★ Featured" : "☆ Feature"}
        </button>
      )}
      {visible !== undefined && (
        <button type="submit" name="intent" value="visible" className={small} aria-pressed={!visible} aria-label={`${visible ? "Hide" : "Show"} ${label}`}>
          {visible ? "Hide" : "Show"}
        </button>
      )}
      <button
        type="submit"
        name="intent"
        value="delete"
        className={`${small} text-red-700 hover:border-red-700 dark:text-red-300`}
        aria-label={`Delete ${label}`}
      >
        Delete
      </button>
    </ActionForm>
  );
}
