"use client";

import { Briefcase, Check, Loader2, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import PasswordInput from "./password-input";
import {
  getPasswordStrength,
  validateConfirmPassword,
  validateEmail,
  validateEmployerId,
  validateFullName,
  validatePassword,
} from "./validation";

type RoleChoice = "employer" | "candidate";

interface SignUpFormProps {
  onSwitchToSignIn: () => void;
  onSuccess: () => void;
}

export default function SignUpForm({
  onSwitchToSignIn,
  onSuccess,
}: SignUpFormProps) {
  const [role, setRole] = useState<RoleChoice>("candidate");
  const [employerId, setEmployerId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [touched, setTouched] = useState({
    employerId: false,
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false,
    terms: false,
  });

  const [errors, setErrors] = useState({
    employerId: "",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const strength = getPasswordStrength(password);

  const handleRoleChange = (nextRole: RoleChoice) => {
    setRole(nextRole);
    if (nextRole === "candidate") {
      setEmployerId("");
      setTouched((prev) => ({ ...prev, employerId: false }));
      setErrors((prev) => ({ ...prev, employerId: "" }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors = {
      employerId: role === "employer" ? validateEmployerId(employerId) : "",
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: acceptedTerms ? "" : "Terms must be accepted",
    };

    setTouched({
      employerId: role === "employer",
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
      terms: true,
    });
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSubmitting(true);
    submitTimerRef.current = setTimeout(() => {
      setRole("candidate");
      setEmployerId("");
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAcceptedTerms(false);
      setTouched({
        employerId: false,
        fullName: false,
        email: false,
        password: false,
        confirmPassword: false,
        terms: false,
      });
      setErrors({
        employerId: "",
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        terms: "",
      });
      setIsSubmitting(false);
      onSuccess();
    }, 1000);
  };

  const isEmployerIdValid =
    role === "employer" &&
    touched.employerId &&
    !errors.employerId &&
    Boolean(employerId.trim());
  const isNameValid =
    touched.fullName && !errors.fullName && Boolean(fullName.trim());
  const isEmailValid = touched.email && !errors.email && Boolean(email.trim());
  const isPasswordValid =
    touched.password && !errors.password && password.length >= 8;
  const isConfirmValid =
    touched.confirmPassword &&
    !errors.confirmPassword &&
    Boolean(confirmPassword) &&
    confirmPassword === password;

  const activeSegments =
    strength.score === 0 ? 0 : strength.score === 1 ? 1 : strength.score === 2 ? 3 : 4;

  return (
    <div className="w-full">
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
        Create your SkillKwiz account
      </h2>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Role radio cards */}
        <div
          role="radiogroup"
          aria-label="Account role"
          className="grid grid-cols-2 gap-3 mb-1"
        >
          {(
            [
              { value: "employer", label: "I'm an Employer", Icon: Briefcase },
              { value: "candidate", label: "I'm a Candidate", Icon: User },
            ] as const
          ).map(({ value, label, Icon }) => {
            const selected = role === value;
            return (
              <label
                key={value}
                className={`h-12 rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 px-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-[#f6c648] ${
                  selected
                    ? "bg-white text-[#00418d] ring-2 ring-[#f6c648]"
                    : "bg-transparent border border-white/60 text-white [@media(hover:hover)]:hover:bg-white/10"
                }`}
              >
                <input
                  type="radio"
                  name="signup-role"
                  value={value}
                  checked={selected}
                  onChange={() => handleRoleChange(value)}
                  disabled={isSubmitting}
                  className="sr-only"
                />
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{label}</span>
                {selected && (
                  <Check
                    className="w-3.5 h-3.5 text-[#00418d] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </label>
            );
          })}
        </div>

        {/* Employer ID (only when Employer is selected) */}
        {role === "employer" && (
          <div className="flex flex-col gap-1">
            <label htmlFor="signup-employer-id" className="sr-only">
              Employer ID
            </label>
            <div className="relative">
              <input
                id="signup-employer-id"
                type="text"
                value={employerId}
                onChange={(e) => {
                  const next = e.target.value;
                  setEmployerId(next);
                  if (touched.employerId) {
                    setErrors((prev) => ({
                      ...prev,
                      employerId: validateEmployerId(next),
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, employerId: true }));
                  setErrors((prev) => ({
                    ...prev,
                    employerId: validateEmployerId(employerId),
                  }));
                }}
                placeholder="Enter your Employer ID"
                autoComplete="organization"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.employerId)}
                aria-describedby={
                  errors.employerId ? "signup-employer-id-error" : undefined
                }
                className={`h-12 w-full rounded-lg bg-white px-4 pr-10 text-base text-gray-900 placeholder:text-gray-500 border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8e8] disabled:opacity-60 ${
                  errors.employerId
                    ? "border-[#f73e5d]"
                    : isEmployerIdValid
                    ? "border-emerald-400"
                    : "border-transparent"
                }`}
              />
              {isEmployerIdValid && (
                <Check
                  className="w-4 h-4 text-emerald-600 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </div>
            {errors.employerId && (
              <p
                id="signup-employer-id-error"
                role="alert"
                aria-live="polite"
                className="text-sm text-[#ffc2cc]"
              >
                {errors.employerId}
              </p>
            )}
          </div>
        )}

        {/* Full Name */}
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-name" className="sr-only">
            Full name
          </label>
          <div className="relative">
            <input
              id="signup-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                const next = e.target.value;
                setFullName(next);
                if (touched.fullName) {
                  setErrors((prev) => ({
                    ...prev,
                    fullName: validateFullName(next),
                  }));
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, fullName: true }));
                setErrors((prev) => ({
                  ...prev,
                  fullName: validateFullName(fullName),
                }));
              }}
              placeholder="Full name"
              autoComplete="name"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? "signup-name-error" : undefined
              }
              className={`h-12 w-full rounded-lg bg-white px-4 pr-10 text-base text-gray-900 placeholder:text-gray-500 border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8e8] disabled:opacity-60 ${
                errors.fullName
                  ? "border-[#f73e5d]"
                  : isNameValid
                  ? "border-emerald-400"
                  : "border-transparent"
              }`}
            />
            {isNameValid && (
              <Check
                className="w-4 h-4 text-emerald-600 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            )}
          </div>
          {errors.fullName && (
            <p
              id="signup-name-error"
              role="alert"
              aria-live="polite"
              className="text-sm text-[#ffc2cc]"
            >
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-email" className="sr-only">
            Email
          </label>
          <div className="relative">
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => {
                const next = e.target.value;
                setEmail(next);
                if (touched.email) {
                  setErrors((prev) => ({
                    ...prev,
                    email: validateEmail(next),
                  }));
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, email: true }));
                setErrors((prev) => ({
                  ...prev,
                  email: validateEmail(email),
                }));
              }}
              placeholder="Email"
              autoComplete="email"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "signup-email-error" : undefined}
              className={`h-12 w-full rounded-lg bg-white px-4 pr-10 text-base text-gray-900 placeholder:text-gray-500 border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8e8] disabled:opacity-60 ${
                errors.email
                  ? "border-[#f73e5d]"
                  : isEmailValid
                  ? "border-emerald-400"
                  : "border-transparent"
              }`}
            />
            {isEmailValid && (
              <Check
                className="w-4 h-4 text-emerald-600 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            )}
          </div>
          {errors.email && (
            <p
              id="signup-email-error"
              role="alert"
              aria-live="polite"
              className="text-sm text-[#ffc2cc]"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Password + 4-segment Strength Bar */}
        <div className="flex flex-col gap-1">
          <PasswordInput
            id="signup-password"
            label="Password"
            value={password}
            onChange={(next) => {
              setPassword(next);
              if (touched.password) {
                setErrors((prev) => ({
                  ...prev,
                  password: validatePassword(next),
                }));
              }
              if (touched.confirmPassword) {
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: validateConfirmPassword(
                    next,
                    confirmPassword
                  ),
                }));
              }
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, password: true }));
              setErrors((prev) => ({
                ...prev,
                password: validatePassword(password),
              }));
            }}
            placeholder="Password (min. 8 characters)"
            autoComplete="new-password"
            error={errors.password}
            isValid={isPasswordValid}
            disabled={isSubmitting}
          />

          {password.length > 0 && (
            <div className="mt-2" aria-live="polite">
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((segment) => (
                  <span
                    key={segment}
                    className={`h-1.5 rounded-full transition-colors ${
                      segment < activeSegments
                        ? strength.barColorClass
                        : "bg-white/20"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-xs text-white/80 font-medium">
                Password strength: {strength.label}
              </p>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <PasswordInput
          id="signup-confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={(next) => {
            setConfirmPassword(next);
            if (touched.confirmPassword) {
              setErrors((prev) => ({
                ...prev,
                confirmPassword: validateConfirmPassword(password, next),
              }));
            }
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, confirmPassword: true }));
            setErrors((prev) => ({
              ...prev,
              confirmPassword: validateConfirmPassword(
                password,
                confirmPassword
              ),
            }));
          }}
          placeholder="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          isValid={isConfirmValid}
          disabled={isSubmitting}
        />

        {/* Terms & Privacy Policy */}
        <div className="flex flex-col gap-1 mt-1">
          <label className="flex items-start gap-3 text-sm text-white/90 leading-snug cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                const checked = e.target.checked;
                setAcceptedTerms(checked);
                setTouched((prev) => ({ ...prev, terms: true }));
                setErrors((prev) => ({
                  ...prev,
                  terms: checked ? "" : "Terms must be accepted",
                }));
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.terms)}
              aria-describedby={errors.terms ? "signup-terms-error" : undefined}
              className="h-5 w-5 shrink-0 mt-0.5 rounded accent-[#f73e5d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648]"
            />
            <span>
              I agree to the{" "}
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="text-[#f6c648] underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] rounded"
              >
                Terms
              </a>{" "}
              &amp;{" "}
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="text-[#f6c648] underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] rounded"
              >
                Privacy Policy
              </a>
            </span>
          </label>
          {errors.terms && (
            <p
              id="signup-terms-error"
              role="alert"
              aria-live="polite"
              className="text-sm text-[#ffc2cc]"
            >
              {errors.terms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 h-12 w-full rounded-lg bg-[#f73e5d] text-white font-semibold flex items-center justify-center gap-2 transition [@media(hover:hover)]:hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-white/80 mt-4">
        Already have an account?{" "}
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSwitchToSignIn}
          className="text-[#f6c648] font-semibold underline-offset-2 [@media(hover:hover)]:hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] rounded px-1 disabled:opacity-60"
        >
          Sign In
        </button>
      </p>

      <p className="text-center text-xs text-white/70 mt-3">
        Demo only: no data is stored.
      </p>
    </div>
  );
}
