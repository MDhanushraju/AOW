"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

interface SuccessStateProps {
  mode: "signin" | "signup";
  prefersReducedMotion: boolean;
  onContinue: () => void;
}

export default function SuccessState({
  mode,
  prefersReducedMotion,
  onContinue,
}: SuccessStateProps) {
  const [entered, setEntered] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setEntered(true);
      return;
    }
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, [prefersReducedMotion]);

  const title =
    mode === "signup" ? "Thank you for signing up!" : "Welcome back!";
  const message =
    mode === "signup"
      ? "Your demo account has been created. You can now explore SkillKwiz assessments."
      : "You have signed in to the SkillKwiz front-end demo.";

  const iconStyle: React.CSSProperties = prefersReducedMotion
    ? { opacity: 1, transform: "none" }
    : {
        opacity: entered ? 1 : 0,
        transform: entered ? "scale(1)" : "scale(0.65)",
        transitionProperty: "transform, opacity",
        transitionDuration: "350ms",
        transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
      };

  return (
    <div className="w-full text-center text-white py-6">
      <div className="flex justify-center mb-5">
        <div
          style={iconStyle}
          className="w-20 h-20 rounded-full bg-emerald-400/20 border-2 border-emerald-400 flex items-center justify-center"
        >
          <CheckCircle2
            className="w-11 h-11 text-emerald-300"
            aria-hidden="true"
          />
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-3">{title}</h2>
      <p className="text-sm text-blue-100 mb-7 max-w-xs mx-auto">{message}</p>

      <button
        type="button"
        onClick={onContinue}
        className="px-8 py-3 rounded-md bg-[#f73e5d] text-white font-medium transition-opacity [@media(hover:hover)]:hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] focus-visible:ring-offset-2 focus-visible:ring-offset-[#00418d]"
      >
        Back to Sign In
      </button>
    </div>
  );
}
