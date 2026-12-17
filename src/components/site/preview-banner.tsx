import Link from "next/link";

export function PreviewBanner() {
  return (
    <div role="status" className="border-b border-amber-600/40 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-5 py-2 text-sm">
        <span>
          <strong>Draft preview.</strong> Only you can see this. Publish from the admin area to make it live.
        </span>
        <Link href="/admin" className="underline underline-offset-4">
          Back to admin
        </Link>
      </div>
    </div>
  );
}
