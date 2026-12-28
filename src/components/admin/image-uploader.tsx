"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";
import { useCsrf } from "./action-form";

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_WIDTH = 2000;

/**
 * Large photos and screenshots are scaled down to 2000 px wide WebP in the
 * browser, so they upload fast and stay under the 4 MB limit. GIFs are sent as is.
 */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    if (bitmap.width <= MAX_WIDTH && file.size <= 1.5 * 1024 * 1024) {
      bitmap.close();
      return file;
    }
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

type Props = {
  /** The project or hackathon the images are added to. */
  targetId: string;
  action: (formData: FormData) => Promise<ActionResult>;
  remaining: number;
  /** Most images the target may hold, for the messages. */
  limit?: number;
  /** Prefix for element ids when several uploaders are on one page. */
  idPrefix?: string;
};

/** Uploads screenshots one per request (Vercel limits a request to 4.5 MB) and adds them to the gallery. */
export function ImageUploader({ targetId, action, remaining, limit = 16, idPrefix = "upload" }: Props) {
  const csrf = useCsrf();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const captionRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);

  function upload() {
    const files = [...(inputRef.current?.files ?? [])];
    if (files.length === 0) {
      setResult({ ok: false, message: "Choose one or more images first." });
      return;
    }
    if (files.length > remaining) {
      setResult({ ok: false, message: `This project has room for ${remaining} more image${remaining === 1 ? "" : "s"} (${limit} at most).` });
      return;
    }
    setResult(null);
    startTransition(async () => {
      const errors: string[] = [];
      let added = 0;
      for (const [i, original] of files.entries()) {
        setProgress(`Uploading ${i + 1} of ${files.length}: ${original.name}`);
        const file = await shrink(original);
        if (file.size > MAX_BYTES) {
          errors.push(`“${original.name}” is still over 4 MB after resizing.`);
          continue;
        }
        const formData = new FormData();
        formData.set("csrf", csrf);
        formData.set("targetId", targetId);
        formData.set("caption", captionRef.current?.value ?? "");
        formData.append("images", file);
        try {
          const outcome = await action(formData);
          if (outcome.ok) added++;
          else errors.push(...(outcome.errors?.length ? outcome.errors : [outcome.message]));
        } catch {
          errors.push(`“${original.name}” could not be uploaded. Check your connection and try again.`);
        }
      }
      setProgress("");
      if (inputRef.current) inputRef.current.value = "";
      setResult(
        errors.length === 0
          ? { ok: true, message: `${added === 1 ? "Image" : `${added} images`} added to the gallery in your draft. Edit captions and order in the box above.` }
          : { ok: false, message: added ? `${added} uploaded, but some failed:` : "Nothing was uploaded:", errors },
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-3" aria-busy={pending}>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor={`${idPrefix}-images`} className="block text-sm font-medium">
            Images
          </label>
          <input
            ref={inputRef}
            id={`${idPrefix}-images`}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            disabled={pending || remaining === 0}
            className="mt-1 block w-full text-sm file:mr-3 file:h-9 file:rounded-card file:border file:border-border file:bg-bg file:px-3 file:text-sm file:text-fg"
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-caption`} className="block text-sm font-medium">
            Caption <span className="text-muted">(optional, for all)</span>
          </label>
          <input
            ref={captionRef}
            id={`${idPrefix}-caption`}
            type="text"
            maxLength={150}
            disabled={pending}
            className="mt-1 block w-full rounded-card border border-border bg-bg px-3 py-2 text-sm text-fg focus:border-fg focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={upload}
          disabled={pending || remaining === 0}
          className="inline-flex h-9 items-center justify-center rounded-card bg-accent px-4 text-sm font-medium text-on-accent transition-colors hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Uploading…" : "Upload"}
        </button>
      </div>
      <p className="text-xs text-muted">
        PNG, JPEG, WebP or GIF. Large images are resized to 2000 px wide WebP before upload; each must end up under 4 MB.
        {remaining === 0 && ` Full (${limit} images).`}
      </p>
      <div aria-live="polite">
        {pending && progress && <p className="text-sm text-muted">{progress}</p>}
        {result && !pending && (
          <div
            role={result.ok ? "status" : "alert"}
            className={`rounded-card border px-3 py-2 text-sm ${
              result.ok ? "border-emerald-700/40 text-emerald-800 dark:text-emerald-300" : "border-red-700/50 text-red-800 dark:text-red-300"
            }`}
          >
            <p>{result.message}</p>
            {result.errors && result.errors.length > 0 && (
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {result.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
