"use client";

import { Briefcase, Check, Loader2, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import PasswordInput from "./password-input";
import SocialButtons from "./social-buttons";
import {
  validateEmail,
  validateEmployerId,
  validatePassword,
} from "./validation";

type RoleChoice = "employer" | "candidate";

interface SignInFormProps {
  onSwitchToSignUp: () => void;
  onSuccess: () => void;
}

export default function SignInForm({
  onSwitchToSignUp,
  onSuccess,
}: SignInFormProps) {
  const [role, setRole] = useState<RoleChoice>("candidate");
  const [employerId, setEmployerId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [touched, setTouched] = useState({
    employerId: false,
    email: false,
    password: false,
  });
  const [errors, setErrors] = useState({
    employerId: "",
    email: "",
    password: "",
  });
  const [forgotNotice, setForgotNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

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

    const employerIdErr =
      role === "employer" ? validateEmployerId(employerId) : "";
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    setTouched({
      employerId: role === "employer",
      email: true,
      password: true,
    });
    setErrors({
      employerId: employerIdErr,
      email: emailErr,
      password: passwordErr,
    });

    if (employerIdErr || emailErr || passwordErr) return;

    setIsSubmitting(true);
    submitTimerRef.current = setTimeout(() => {
      setRole("candidate");
      setEmployerId("");
      setEmail("");
      setPassword("");
      setRememberMe(false);
      setTouched({ employerId: false, email: false, password: false });
      setErrors({ employerId: "", email: "", password: "" });
      setForgotNotice("");
      setIsSubmitting(false);
      onSuccess();
    }, 1000);
  };

  const isEmployerIdValid =
    role === "employer" &&
    touched.employerId &&
    !errors.employerId &&
    Boolean(employerId.trim());
  const isEmailValid = touched.email && !errors.email && Boolean(email.trim());
  const isPasswordValid =
    touched.password && !errors.password && password.length >= 8;

  return (
    <div className="w-full">
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
        Sign in to Skill Kwiz
      </h2>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Role Selector */}
        <div
          role="radiogroup"
          aria-label="Sign in role"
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
                  name="signin-role"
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
            <label htmlFor="signin-employer-id" className="sr-only">
              Employer ID
            </label>
            <div className="relative">
              <input
                id="signin-employer-id"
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
                autoComplete="username"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.employerId)}
                aria-describedby={
                  errors.employerId ? "signin-employer-id-error" : undefined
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
                id="signin-employer-id-error"
                role="alert"
                aria-live="polite"
                className="text-sm text-[#ffc2cc]"
              >
                {errors.employerId}
              </p>
            )}
          </div>
        )}

        {/* Email */}
        <div className="flex flex-col gap-1">
          <label htmlFor="signin-email" className="sr-only">
            Email
          </label>
          <div className="relative">
            <input
              id="signin-email"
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
              aria-describedby={errors.email ? "signin-email-error" : undefined}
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
              id="signin-email-error"
              role="alert"
              aria-live="polite"
              className="text-sm text-[#ffc2cc]"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="signin-password"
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
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, password: true }));
            setErrors((prev) => ({
              ...prev,
              password: validatePassword(password),
            }));
          }}
          placeholder="Password"
          autoComplete="current-password"
          error={errors.password}
          isValid={isPasswordValid}
          disabled={isSubmitting}
        />

        {/* Remember me & Forget Password */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3 text-sm text-white">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
                className="h-5 w-5 rounded accent-[#f73e5d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648]"
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                setForgotNotice("Password reset isn't available in this demo")
              }
              className="text-white/90 [@media(hover:hover)]:hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] rounded px-1"
            >
              Forget Password?
            </button>
          </div>
          {forgotNotice && (
            <p
              aria-live="polite"
              className="text-xs text-[#f6c648] font-medium"
            >
              {forgotNotice}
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
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-white/80 mt-4">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSwitchToSignUp}
          className="text-[#f6c648] font-semibold underline-offset-2 [@media(hover:hover)]:hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] rounded px-1 disabled:opacity-60"
        >
          Sign Up
        </button>
      </p>

      <SocialButtons disabled={isSubmitting} />

      <p className="text-center text-xs text-white/70 mt-3">
        Demo only: no data is stored.
      </p>
    </div>
  );
}
