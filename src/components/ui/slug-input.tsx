import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Generates a URL-safe slug from any text string (e.g. "AC Repair" -> "ac-repair").
 */
export function generateSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Sanitizes manual user typing in a slug input without stripping trailing hyphens mid-edit.
 */
function sanitizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "");
}

export interface SlugInputProps {
  id?: string;
  label?: string;
  hint?: string;
  required?: boolean;
  /** Source text (e.g. category or service name) used to auto-generate the slug */
  sourceValue: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  /** Allow the Auto button to keep the slug synced with sourceValue until manually edited */
  autoGenerate?: boolean;
  /** Start in manual mode while keeping auto-generation available via the Auto button */
  initialManual?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable slug input component that auto-generates URL-friendly slugs from a source field
 * and allows manual overrides with one-click regeneration.
 */
export function SlugInput({
  id = "slug",
  label = "Slug",
  hint,
  required = false,
  sourceValue,
  value,
  onChange,
  placeholder = "auto-generated-slug",
  error,
  autoGenerate = true,
  initialManual = !autoGenerate,
  disabled = false,
  className,
}: SlugInputProps) {
  const [isManual, setIsManual] = useState(initialManual);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!autoGenerate || isManual) return;

    const nextSlug = generateSlug(sourceValue);
    if (nextSlug !== value) {
      onChangeRef.current(nextSlug);
    }
  }, [sourceValue, autoGenerate, isManual, value]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsManual(true);
    onChangeRef.current(sanitizeSlugInput(event.target.value));
  };

  const handleRegenerate = () => {
    if (autoGenerate) {
      setIsManual(false);
    }
    const nextSlug = generateSlug(sourceValue);
    if (nextSlug !== value) {
      onChangeRef.current(nextSlug);
    }
  };

  const isSynced = autoGenerate && !isManual;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          {label}{" "}
          {required && <span className="text-red-500">*</span>}
          {hint && (
            <span className="ml-1 text-xs font-normal text-slate-400">
              {hint}
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={cn(
            "h-11 w-full rounded-xl border bg-white pl-3 pr-20 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50",
            error
              ? "border-red-400 focus:ring-2 focus:ring-red-100"
              : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          )}
        />

        <button
          type="button"
          disabled={disabled || !sourceValue.trim()}
          onClick={handleRegenerate}
          title={
            isSynced
              ? "Auto-syncing from name"
              : "Regenerate slug from name"
          }
          className={cn(
            "absolute right-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
            isSynced
              ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          <RefreshCw className="h-3 w-3" />
          <span>Auto</span>
        </button>
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}

export default SlugInput;
