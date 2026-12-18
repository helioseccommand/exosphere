import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cx } from "./utils";

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label = "Tabs",
  className,
}: {
  items: ReadonlyArray<{ value: T; label: ReactNode }>;
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div data-kit="tabs" role="tablist" aria-label={label} className={className}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-pressed={active}
            className="exo-focus"
            onClick={() => onChange(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label = "Options",
  className,
}: {
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div data-kit="segmented" role="radiogroup" aria-label={label} className={className}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={opt.value === value}
          className="exo-focus"
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  disabled,
  label,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      data-kit="toggle"
      className={cx("exo-focus", className)}
      onClick={() => onChange(!checked)}
    >
      <span data-kit="toggle-thumb" aria-hidden />
    </button>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-kit="field" className={className}>
      <label data-kit="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <FieldError>{error}</FieldError> : hint ? <span data-kit="field-hint">{hint}</span> : null}
    </div>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  return (
    <span data-kit="field-error" role="alert">
      {children}
    </span>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input data-kit="input" className={cx("exo-focus", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea data-kit="textarea" className={cx("exo-focus", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select data-kit="select" className={cx("exo-focus", className)} {...rest}>
      {children}
    </select>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <label data-kit="checkbox" className={className}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        className="exo-sr-only"
        onChange={(event) => onChange(event.target.checked)}
      />
      <span data-kit="checkbox-box" data-checked={checked ? "true" : undefined} aria-hidden>
        {checked ? (
          <svg width="10" height="10" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges">
            <rect x="1" y="4" width="1" height="1" />
            <rect x="2" y="5" width="1" height="1" />
            <rect x="3" y="4" width="1" height="1" />
            <rect x="4" y="3" width="1" height="1" />
            <rect x="5" y="2" width="1" height="1" />
            <rect x="6" y="1" width="1" height="1" />
          </svg>
        ) : null}
      </span>
      {label}
    </label>
  );
}
