"use client";

import { useEffect, useRef, useState } from "react";
import AuthPanelImage from "@/components/auth-card/auth-panel-image";
import SignInForm from "@/components/auth-card/sign-in-form";
import SignUpForm from "@/components/auth-card/sign-up-form";
import SuccessState from "@/components/auth-card/success-state";
import RevealOnScroll from "@/components/reveal-on-scroll";
import { useDemoAuth } from "@/contexts/demo-auth-context";

type AuthView = "signin" | "signup" | "success";

export default function LoginSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { isSignedIn, signIn, signOut } = useDemoAuth();
  const [view, setView] = useState<AuthView>(isSignedIn ? "success" : "signin");
  const [successMode, setSuccessMode] = useState<"signin" | "signup">("signin");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const wasSignedInRef = useRef(isSignedIn);

  useEffect(() => {
    if (wasSignedInRef.current && !isSignedIn && view === "success") {
      setView("signin");
    }
    wasSignedInRef.current = isSignedIn;
  }, [isSignedIn, view]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mediaQuery.matches);
    sync();
    mediaQuery.addEventListener("change", sync);
    return () => mediaQuery.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    let fallbackTimer: number | null = null;
    const scrollToForm = () => {
      sectionRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    };

    const activateSignUp = () => {
      setView("signup");
      requestAnimationFrame(scrollToForm);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      fallbackTimer = window.setTimeout(scrollToForm, 140);
    };

    if (window.location.hash === "#signup") {
      activateSignUp();
    }

    const handleHashChange = () => {
      if (window.location.hash === "#signup") {
        activateSignUp();
      }
    };

    const handleCustomOpen = () => {
      activateSignUp();
    };

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("skillkwiz:open-signup", handleCustomOpen);
    return () => {
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("skillkwiz:open-signup", handleCustomOpen);
    };
  }, []);

  const handleSuccess = (mode: "signin" | "signup") => {
    signIn();
    setSuccessMode(mode);
    setView("success");
  };

  const handleSignOut = () => {
    signOut();
    setView("signin");
  };

  const transitionClass = prefersReducedMotion
    ? ""
    : "transition-[opacity,transform] duration-300 ease-out";

  return (
    <section
      id="auth"
      ref={sectionRef}
      className="py-16 bg-[#000c2a] overflow-x-clip scroll-mt-24 lg:scroll-mt-28"
    >
      <span
        id="signup"
        aria-hidden="true"
        className="block h-0 scroll-mt-24 lg:scroll-mt-28"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <RevealOnScroll direction="up" distancePx={24}>
          <div className="rounded-xl overflow-hidden shadow-xl bg-white grid grid-cols-1 md:grid-cols-2">
            <AuthPanelImage />

            <div className="bg-[#00418d] p-6 md:p-10 flex items-center">
              <div className="grid w-full items-center">
                <div
                  aria-hidden={view !== "signin"}
                  className={`col-start-1 row-start-1 w-full ${transitionClass} ${
                    view === "signin"
                      ? "opacity-100 translate-x-0 pointer-events-auto relative z-10"
                      : "invisible opacity-0 -translate-x-4 pointer-events-none select-none"
                  }`}
                >
                  <SignInForm
                    onSwitchToSignUp={() => setView("signup")}
                    onSuccess={() => handleSuccess("signin")}
                  />
                </div>

                <div
                  aria-hidden={view !== "signup"}
                  className={`col-start-1 row-start-1 w-full ${transitionClass} ${
                    view === "signup"
                      ? "opacity-100 translate-x-0 pointer-events-auto relative z-10"
                      : "invisible opacity-0 translate-x-4 pointer-events-none select-none"
                  }`}
                >
                  <SignUpForm
                    onSwitchToSignIn={() => setView("signin")}
                    onSuccess={() => handleSuccess("signup")}
                  />
                </div>

                <div
                  aria-hidden={view !== "success"}
                  className={`col-start-1 row-start-1 w-full ${transitionClass} ${
                    view === "success"
                      ? "opacity-100 translate-x-0 pointer-events-auto relative z-10"
                      : "invisible opacity-0 translate-x-4 pointer-events-none select-none"
                  }`}
                >
                  <SuccessState
                    mode={successMode}
                    prefersReducedMotion={prefersReducedMotion}
                    onContinue={handleSignOut}
                  />
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
