"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  error?: string;
  isValid?: boolean;
  disabled?: boolean;
}

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  error,
  isValid = false,
  disabled = false,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`h-12 w-full rounded-lg bg-white px-4 pr-16 text-base text-gray-900 placeholder:text-gray-500 border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8e8] disabled:opacity-60 ${
            error
              ? "border-[#f73e5d]"
              : isValid
              ? "border-emerald-400"
              : "border-transparent"
          }`}
        />

        <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
          {isValid && !error && (
            <Check
              className="w-4 h-4 text-emerald-600 pointer-events-none"
              aria-hidden="true"
            />
          )}
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="h-10 w-10 flex items-center justify-center rounded-md text-gray-600 [@media(hover:hover)]:hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          aria-live="polite"
          className="text-sm text-[#ffc2cc]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
