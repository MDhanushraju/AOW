"use client";

import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { useRevealOnScroll } from "@/components/reveal-on-scroll";

const AUTH_PANEL_IMAGE = "/images/auth-assessment.webp";

const TRUST_POINTS = [
  "Verified skill reports",
  "Secure testing centers",
  "Instant results",
];

export default function AuthPanelImage() {
  const { ref, isVisible, prefersReducedMotion } =
    useRevealOnScroll<HTMLDivElement>({ threshold: 0.2 });

  const listStyle: React.CSSProperties = prefersReducedMotion
    ? { opacity: 1, transform: "none" }
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? "translate3d(0, 0, 0)"
          : "translate3d(0, 12px, 0)",
        transitionProperty: "transform, opacity",
        transitionDuration: "600ms",
        transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
      };

  return (
    <div ref={ref} className="relative flex flex-col bg-white">
      <div className="relative w-full aspect-[16/10] max-h-[200px] min-[400px]:max-h-none md:aspect-auto md:flex-1 md:min-h-[420px] overflow-hidden">
        <Image
          src={AUTH_PANEL_IMAGE}
          alt="Professionals completing skill assessments together in a bright workspace"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-center"
        />
      </div>

      <div className="p-4 md:p-5 border-t border-gray-100 bg-white">
        <ul
          style={listStyle}
          className="flex flex-col min-[420px]:flex-row flex-wrap gap-2"
        >
          {TRUST_POINTS.map((point) => (
            <li
              key={point}
              className="inline-flex items-center gap-2 rounded-full bg-[#eef6ff] text-[#00418d] text-sm font-medium px-3 py-1.5 whitespace-nowrap w-fit"
            >
              <CheckCircle2
                className="w-4 h-4 text-[#00a8e8] shrink-0"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
