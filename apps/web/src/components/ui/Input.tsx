import { forwardRef } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="block pl-1 font-serif text-sm font-extrabold text-ink">
          {label}
          {required && <span className="ml-0.5 text-pastel-text-red" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="pl-1 text-xs font-bold text-pastel-text-red">
          {error}
        </p>
      ) : hint ? (
        <p className="pl-1 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, className, id, ...props },
  ref,
) {
  const inputId = id ?? props.name;
  return (
    <Field label={label} htmlFor={inputId} error={error} hint={hint} required={props.required}>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "input-base",
            leftIcon && "pl-11",
            error && "shadow-[inset_5px_5px_12px_rgba(190,18,60,0.18),inset_-5px_-5px_12px_#ffffff,0_0_0_4px_rgba(225,29,72,0.18)]",
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        />
      </div>
    </Field>
  );
});

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: Array<{ label: string; value: string }>;
}

export function Select({ label, error, hint, options, className, id, ...props }: SelectProps) {
  const selectId = id ?? props.name;
  return (
    <Field label={label} htmlFor={selectId} error={error} hint={hint} required={props.required}>
      <select
        id={selectId}
        className={cn(
          "input-base appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23635F69%22%20stroke-width%3D%222.5%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-11",
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, className, id, ...props },
  ref,
) {
  const textareaId = id ?? props.name;
  return (
    <Field label={label} htmlFor={textareaId} error={error} hint={hint} required={props.required}>
      <textarea
        ref={ref}
        id={textareaId}
        className={cn(
          "input-base h-auto min-h-[104px] resize-y py-2.5",
          error && "shadow-[inset_5px_5px_12px_rgba(190,18,60,0.18),inset_-5px_-5px_12px_#ffffff]",
          className,
        )}
        {...props}
      />
    </Field>
  );
});
