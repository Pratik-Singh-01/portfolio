import type { ReactNode } from "react";

const inputClass =
  "mt-1 block w-full rounded-card border border-border bg-bg px-3 py-2 text-sm text-fg placeholder:text-muted/80 focus:border-fg focus:outline-none";

type FieldProps = {
  label: string;
  name: string;
  /** Prefix for the element id when the same field appears in several forms on one page. */
  idPrefix?: string;
  defaultValue?: string;
  hint?: ReactNode;
  type?: "text" | "email" | "url" | "password" | "color";
  maxLength?: number;
  required?: boolean;
  placeholder?: string;
  rows?: number;
  autoComplete?: string;
  className?: string;
};

export function Field({ label, name, idPrefix, defaultValue, hint, type = "text", maxLength, required, placeholder, rows, autoComplete, className }: FieldProps) {
  const id = `${idPrefix ? `${idPrefix}-` : ""}${name}`;
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {required && <span className="text-muted"> (required)</span>}
      </label>
      {rows ? (
        <textarea
          id={id}
          name={name}
          defaultValue={defaultValue}
          maxLength={maxLength}
          required={required}
          placeholder={placeholder}
          rows={rows}
          aria-describedby={hintId}
          className={inputClass}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          defaultValue={defaultValue}
          maxLength={maxLength}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete ?? "off"}
          aria-describedby={hintId}
          className={type === "color" ? "mt-1 block h-10 w-20 cursor-pointer rounded-card border border-border bg-bg p-1" : inputClass}
        />
      )}
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Checkbox({ label, name, idPrefix, defaultChecked, hint }: { label: string; name: string; idPrefix?: string; defaultChecked?: boolean; hint?: string }) {
  const id = `${idPrefix ? `${idPrefix}-` : ""}${name}`;
  return (
    <div className="flex items-start gap-2">
      <input id={id} name={name} type="checkbox" defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-[var(--accent)]" />
      <label htmlFor={id} className="text-sm">
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </label>
    </div>
  );
}

export function Select({ label, name, idPrefix, defaultValue, options, hint }: { label: string; name: string; idPrefix?: string; defaultValue?: string; options: { value: string; label: string }[]; hint?: string }) {
  const id = `${idPrefix ? `${idPrefix}-` : ""}${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select id={id} name={name} defaultValue={defaultValue} className={inputClass}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function RadioGroup({ legend, name, defaultValue, options }: { legend: string; name: string; defaultValue: string; options: { value: string; label: string }[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {options.map((o) => (
          <label key={o.value} className="flex items-center gap-2 text-sm">
            <input type="radio" name={name} value={o.value} defaultChecked={o.value === defaultValue} className="size-4 accent-[var(--accent)]" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Button({ children, variant = "primary", name, value, className = "", title, "aria-label": ariaLabel }: { children: ReactNode; variant?: "primary" | "secondary" | "danger" | "ghost"; name?: string; value?: string; className?: string; title?: string; "aria-label"?: string }) {
  const styles = {
    primary: "bg-accent text-on-accent hover:opacity-90",
    secondary: "border border-border hover:border-fg",
    danger: "border border-red-700/50 text-red-700 hover:bg-red-700 hover:text-white dark:text-red-300",
    ghost: "text-muted hover:text-fg",
  }[variant];
  return (
    <button
      type="submit"
      name={name}
      value={value}
      title={title}
      aria-label={ariaLabel}
      className={`inline-flex h-9 items-center justify-center rounded-card px-4 text-sm font-medium transition-colors disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function PageTitle({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-card border border-border p-5 ${className}`}>
      {title && <h2 className="mb-4 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}
