import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordInputProps
  extends Omit<ComponentProps<"input">, "type"> {
  leftIcon?: ReactNode;
  hasError?: boolean;
  containerClassName?: string;
}

/**
 * Reusable password input with an accessible show/hide visibility toggle button.
 */
export function PasswordInput({
  className,
  leftIcon,
  hasError = false,
  containerClassName,
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={cn("relative", containerClassName)}>
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {leftIcon}
        </span>
      )}

      <input
        type={visible ? "text" : "password"}
        disabled={disabled}
        className={cn(
          "h-11 w-full rounded-xl border bg-white pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50",
          leftIcon ? "pl-10" : "pl-4",
          hasError
            ? "border-red-400 ring-2 ring-red-100"
            : "border-slate-200",
          className,
        )}
        {...props}
      />

      <button
        type="button"
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-0 top-0 flex h-full w-10 cursor-pointer items-center justify-center text-slate-400 transition-colors hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default PasswordInput;
