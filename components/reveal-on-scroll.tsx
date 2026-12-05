"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";

interface UseRevealOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * Observes an element once via IntersectionObserver and respects
 * the user's prefers-reduced-motion preference.
 */
export function useRevealOnScroll<T extends HTMLElement = HTMLDivElement>({
  threshold = 0.2,
  rootMargin = "0px",
}: UseRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateReducedMotion = () => {
      const reduced = mediaQuery.matches;
      setPrefersReducedMotion(reduced);
      if (reduced) {
        setIsVisible(true);
      }
    };

    updateReducedMotion();
    mediaQuery.addEventListener("change", updateReducedMotion);
    return () => mediaQuery.removeEventListener("change", updateReducedMotion);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isVisible) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, prefersReducedMotion, isVisible]);

  return { ref, isVisible, prefersReducedMotion };
}

type RevealDirection = "up" | "left" | "right" | "none";

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  direction?: RevealDirection;
  distancePx?: number;
  durationMs?: number;
  delayMs?: number;
  threshold?: number;
}

function getHiddenTransform(direction: RevealDirection, distancePx: number) {
  switch (direction) {
    case "up":
      return `translate3d(0, ${distancePx}px, 0)`;
    case "left":
      return `translate3d(-${distancePx}px, 0, 0)`;
    case "right":
      return `translate3d(${distancePx}px, 0, 0)`;
    case "none":
    default:
      return "translate3d(0, 0, 0)";
  }
}

export default function RevealOnScroll({
  children,
  className = "",
  direction = "up",
  distancePx = 20,
  durationMs = 800,
  delayMs = 0,
  threshold = 0.2,
}: RevealOnScrollProps) {
  const { ref, isVisible, prefersReducedMotion } =
    useRevealOnScroll<HTMLDivElement>({ threshold });

  const style: React.CSSProperties = prefersReducedMotion
    ? { opacity: 1, transform: "none" }
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? "translate3d(0, 0, 0)"
          : getHiddenTransform(direction, distancePx),
        transitionProperty: "transform, opacity",
        transitionDuration: `${durationMs}ms`,
        transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
        transitionDelay: `${delayMs}ms`,
        willChange: isVisible ? "auto" : "transform, opacity",
      };

  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  );
}
