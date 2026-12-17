"use client";

import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-all duration-200 placeholder:text-neutral-600 focus:border-white/40 focus:bg-white/10 disabled:opacity-50";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6", className)}>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-4xl sm:text-5xl font-bold leading-none">{title}</h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm text-neutral-400 font-montserrat">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="font-montserrat text-xs font-semibold uppercase tracking-wider text-neutral-400">
        {label}
      </span>
      {children}
      {hint && <span className="font-montserrat text-xs text-neutral-500">{hint}</span>}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputClass, "resize-y", className)} {...props} />;
}

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-white text-black hover:bg-neutral-200 border border-white",
  secondary: "bg-white/5 text-white hover:bg-white/10 border border-white/15",
  danger: "bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/30",
  ghost: "bg-transparent text-neutral-300 hover:bg-white/10 border border-transparent",
};

export function Button({
  variant = "primary",
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 font-montserrat text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40",
        buttonVariants[variant],
        className
      )}
    >
      {loading && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Alert({
  type = "error",
  children,
}: {
  type?: "error" | "success" | "info";
  children: ReactNode;
}) {
  const styles =
    type === "success"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : type === "info"
        ? "border-sky-500/30 bg-sky-500/10 text-sky-200"
        : "border-red-500/30 bg-red-500/10 text-red-300";

  return (
    <div className={cn("rounded-xl border px-4 py-3 font-montserrat text-sm", styles)}>
      {children}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-left transition-colors hover:border-white/20 hover:bg-white/[0.07]"
    >
      <span
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
          checked ? "border-emerald-400/50 bg-emerald-500/80" : "border-white/15 bg-white/10"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-1"
          )}
        />
      </span>
      <span className="min-w-0">
        <span className="block font-montserrat text-sm font-semibold text-white">{label}</span>
        {description && (
          <span className="mt-0.5 block font-montserrat text-xs text-neutral-400">{description}</span>
        )}
      </span>
    </button>
  );
}
