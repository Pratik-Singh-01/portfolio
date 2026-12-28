"use client";

import { createContext, useContext, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import type { ActionResult } from "@/lib/action-result";

const CsrfContext = createContext<string>("");

/** Makes the session's CSRF token available to every admin form. */
export function CsrfProvider({ token, children }: { token: string; children: ReactNode }) {
  return <CsrfContext value={token}>{children}</CsrfContext>;
}

/** The CSRF token, for admin components that call server actions without an ActionForm. */
export function useCsrf(): string {
  return useContext(CsrfContext);
}

type Props = {
  action: (formData: FormData) => Promise<ActionResult | void>;
  children: ReactNode;
  className?: string;
  /** Ask before submitting, keyed by the clicked button's value (use "*" for any button). */
  confirm?: Record<string, string>;
  /** Clear the form after a successful submit (used by "add" forms). */
  resetOnSuccess?: boolean;
  /** Only show error messages, not success messages (used by small row buttons). */
  quiet?: boolean;
  /** When this value changes (e.g. the saved data), the inputs remount with fresh default values. */
  resetKey?: string;
  "aria-label"?: string;
};

/**
 * Submits to a server action without React's automatic form reset, so typed
 * values survive a validation error. Adds the CSRF token to every submission.
 */
export function ActionForm({ action, children, className, confirm, resetOnSuccess, quiet, resetKey, ...rest }: Props) {
  const csrf = useContext(CsrfContext);
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const question = confirm?.[submitter?.value ?? ""] ?? confirm?.["*"];
    if (question && !window.confirm(question)) return;

    const formData = new FormData(event.currentTarget, submitter);
    if (csrf) formData.set("csrf", csrf);
    startTransition(async () => {
      try {
        const outcome = await action(formData);
        if (!outcome) return;
        setResult(outcome);
        if (outcome.ok && resetOnSuccess) formRef.current?.reset();
      } catch {
        setResult({ ok: false, message: "Something went wrong. Reload the page and try again." });
      }
    });
  }

  const show = result && !(quiet && result.ok);
  return (
    <form ref={formRef} onSubmit={onSubmit} className={className} aria-busy={pending} aria-label={rest["aria-label"]}>
      <fieldset key={resetKey} disabled={pending} className="contents">
        {children}
      </fieldset>
      <div aria-live="polite" className={show || (pending && !quiet) ? "basis-full" : "sr-only"}>
        {pending && !quiet && <p className="mt-3 text-sm text-muted">Saving…</p>}
        {show && !pending && (
          <div
            role={result.ok ? "status" : "alert"}
            className={`mt-3 rounded-card border px-3 py-2 text-sm ${
              result.ok
                ? "border-emerald-700/40 text-emerald-800 dark:text-emerald-300"
                : "border-red-700/50 text-red-800 dark:text-red-300"
            }`}
          >
            <p>{result.message}</p>
            {result.errors && result.errors.length > 0 && (
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {result.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
