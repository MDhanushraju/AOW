"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type AnimationPhase = "idle" | "row" | "spread" | "floating";

interface PhotoSpec {
  src: string;
  alt: string;
  tiltClass: string;
  tabletTiltClass: string;
  spreadDelayMs: number;
  floatDurationSec: number;
  floatDelaySec: number;
  mobileSlideX: string;
}

const PHOTOS: PhotoSpec[] = [
  {
    src: "/images/homepage/skills_1.png",
    alt: "Professional working at night",
    tiltClass: "-rotate-12",
    tabletTiltClass: "md:-rotate-3",
    spreadDelayMs: 0,
    floatDurationSec: 4.8,
    floatDelaySec: 0,
    mobileSlideX: "-24px",
  },
  {
    src: "/images/homepage/skills_2.png",
    alt: "Professional in tech environment",
    tiltClass: "-rotate-6",
    tabletTiltClass: "md:rotate-3",
    spreadDelayMs: 160,
    floatDurationSec: 5.4,
    floatDelaySec: 0.9,
    mobileSlideX: "24px",
  },
  {
    src: "/images/homepage/skills_3.png",
    alt: "Professional at workstation",
    tiltClass: "rotate-[9deg]",
    tabletTiltClass: "md:-rotate-2",
    spreadDelayMs: 320,
    floatDurationSec: 5.0,
    floatDelaySec: 1.7,
    mobileSlideX: "-24px",
  },
  {
    src: "/images/homepage/skills_4.png",
    alt: "Business professional looking at digital interface",
    tiltClass: "rotate-6",
    tabletTiltClass: "md:rotate-2",
    spreadDelayMs: 480,
    floatDurationSec: 5.6,
    floatDelaySec: 2.5,
    mobileSlideX: "24px",
  },
];

interface Offset {
  dx: number;
  dy: number;
}

export default function AuthenticateSkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopContainerRef = useRef<HTMLDivElement | null>(null);
  const desktopPhotoRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [phase, setPhase] = useState<AnimationPhase>("idle");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hoveredDesktopIndex, setHoveredDesktopIndex] = useState<number | null>(
    null
  );
  const [rowOffsets, setRowOffsets] = useState<Offset[]>([
    { dx: 0, dy: 0 },
    { dx: 0, dy: 0 },
    { dx: 0, dy: 0 },
    { dx: 0, dy: 0 },
  ]);

  const computeRowOffsets = (): Offset[] | null => {
    const container = desktopContainerRef.current;
    if (!container || window.innerWidth < 1024) return null;

    const containerRect = container.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return null;

    const rects = desktopPhotoRefs.current.map((el) =>
      el ? el.getBoundingClientRect() : null
    );
    if (rects.some((r) => !r || r.width === 0)) return null;

    const cardWidth = rects[0]!.width;
    const rowScale = 0.86;
    const scaledWidth = cardWidth * rowScale;
    const gap = 18;
    const totalRowWidth = 4 * scaledWidth + 3 * gap;
    const startX =
      containerRect.left + (containerRect.width - totalRowWidth) / 2;
    const targetCenterY = containerRect.top + containerRect.height / 2;

    return rects.map((rect, index) => {
      const r = rect!;
      const currentCenterX = r.left + r.width / 2;
      const currentCenterY = r.top + r.height / 2;
      const targetCenterX =
        startX + index * (scaledWidth + gap) + scaledWidth / 2;
      return {
        dx: targetCenterX - currentCenterX,
        dy: targetCenterY - currentCenterY,
      };
    });
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncReducedMotion = () => {
      const reduced = mediaQuery.matches;
      setPrefersReducedMotion(reduced);
      if (reduced) {
        setPhase("floating");
      }
    };

    syncReducedMotion();
    mediaQuery.addEventListener("change", syncReducedMotion);
    return () => mediaQuery.removeEventListener("change", syncReducedMotion);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || phase !== "idle") return;

    const updateIdleOffsets = () => {
      const offsets = computeRowOffsets();
      if (offsets) setRowOffsets(offsets);
    };

    updateIdleOffsets();
    window.addEventListener("resize", updateIdleOffsets);
    return () => window.removeEventListener("resize", updateIdleOffsets);
  }, [prefersReducedMotion, phase]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let spreadTimer: ReturnType<typeof setTimeout> | null = null;
    let floatTimer: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            const offsets = computeRowOffsets();
            if (offsets) {
              setRowOffsets(offsets);
            }
            setPhase("row");

            spreadTimer = setTimeout(() => {
              setPhase("spread");
            }, 450);

            floatTimer = setTimeout(() => {
              setPhase("floating");
            }, 1850);
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      if (spreadTimer) clearTimeout(spreadTimer);
      if (floatTimer) clearTimeout(floatTimer);
    };
  }, [prefersReducedMotion]);

  const isRevealed = phase !== "idle" || prefersReducedMotion;
  const isSpread =
    phase === "spread" || phase === "floating" || prefersReducedMotion;
  const isFloating = phase === "floating" && !prefersReducedMotion;

  const getDesktopMoveStyle = (index: number): React.CSSProperties => {
    if (prefersReducedMotion) {
      return { opacity: 1, transform: "none" };
    }

    if (phase === "idle") {
      const { dx, dy } = rowOffsets[index];
      return {
        opacity: 0,
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.86)`,
        transition: "none",
      };
    }

    if (phase === "row") {
      const { dx, dy } = rowOffsets[index];
      return {
        opacity: 1,
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.86)`,
        transitionProperty: "opacity",
        transitionDuration: "380ms",
        transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
        willChange: "transform, opacity",
      };
    }

    return {
      opacity: 1,
      transform: "translate3d(0, 0, 0) scale(1)",
      transitionProperty: "transform, opacity",
      transitionDuration: "800ms",
      transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
      transitionDelay:
        phase === "spread" ? `${PHOTOS[index].spreadDelayMs}ms` : "0ms",
      willChange: isFloating ? "auto" : "transform, opacity",
    };
  };

  const desktopTextStyle: React.CSSProperties = prefersReducedMotion
    ? { opacity: 1, transform: "none" }
    : {
        opacity: isSpread ? 1 : 0,
        transform: isSpread
          ? "translate3d(0, 0, 0)"
          : "translate3d(0, 20px, 0)",
        transitionProperty: "transform, opacity",
        transitionDuration: "750ms",
        transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
        transitionDelay: phase === "spread" ? "650ms" : "0ms",
        willChange: isFloating ? "auto" : "transform, opacity",
      };

  const mobileTextStyle: React.CSSProperties = prefersReducedMotion
    ? { opacity: 1, transform: "none" }
    : {
        opacity: isRevealed ? 1 : 0,
        transform: isRevealed
          ? "translate3d(0, 0, 0)"
          : "translate3d(0, 20px, 0)",
        transitionProperty: "transform, opacity",
        transitionDuration: "750ms",
        transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
        willChange: isFloating ? "auto" : "transform, opacity",
      };

  const getMobilePhotoStyle = (index: number): React.CSSProperties => {
    if (prefersReducedMotion) {
      return { opacity: 1, transform: "none" };
    }
    return {
      opacity: isRevealed ? 1 : 0,
      transform: isRevealed
        ? "translate3d(0, 0, 0)"
        : `translate3d(${PHOTOS[index].mobileSlideX}, 0, 0)`,
      transitionProperty: "transform, opacity",
      transitionDuration: "800ms",
      transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
      transitionDelay: `${150 + index * 160}ms`,
      willChange: isFloating ? "auto" : "transform, opacity",
    };
  };

  const renderDesktopPhoto = (index: number, gridSlotClass: string) => {
    const photo = PHOTOS[index];
    const isHovered = hoveredDesktopIndex === index;
    const isPushedLeft = index === 0 && hoveredDesktopIndex === 1;
    const isPushedRight = index === 2 && hoveredDesktopIndex === 3;

    let cardStateClass = isSpread ? photo.tiltClass : "rotate-0";
    if (isFloating) {
      if (isHovered) {
        cardStateClass = "rotate-0 scale-105 -translate-y-2 shadow-2xl";
      } else if (isPushedLeft) {
        cardStateClass =
          "lg:-translate-x-[42%] xl:-translate-x-[54%] min-[1400px]:-translate-x-[74%] translate-y-[32%] rotate-0 scale-[0.72] min-[1400px]:scale-[0.8] shadow-md";
      } else if (isPushedRight) {
        cardStateClass =
          "lg:translate-x-[42%] xl:translate-x-[54%] min-[1400px]:translate-x-[74%] translate-y-[32%] rotate-0 scale-[0.72] min-[1400px]:scale-[0.8] shadow-md";
      }
    }

    const tiltTransitionStyle: React.CSSProperties | undefined =
      phase === "spread"
        ? {
            transitionProperty: "transform",
            transitionDuration: "800ms",
            transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
            transitionDelay: `${photo.spreadDelayMs}ms`,
          }
        : undefined;

    return (
      <div
        key={photo.src}
        ref={(el) => {
          desktopPhotoRefs.current[index] = el;
        }}
        onPointerEnter={(e) => {
          if (
            e.pointerType === "mouse" &&
            isFloating &&
            !prefersReducedMotion
          ) {
            setHoveredDesktopIndex(index);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            setHoveredDesktopIndex((prev) => (prev === index ? null : prev));
          }
        }}
        className={`${gridSlotClass} relative ${isHovered ? "z-30" : ""}`}
      >
        <div
          className={`w-full aspect-[3/4] ${
            isFloating ? "motion-safe:animate-float-slow" : ""
          }`}
          style={
            isFloating
              ? {
                  animationDuration: `${photo.floatDurationSec}s`,
                  animationDelay: `${photo.floatDelaySec}s`,
                }
              : undefined
          }
        >
          <div className="w-full h-full" style={getDesktopMoveStyle(index)}>
            <div
              style={tiltTransitionStyle}
              className={`relative w-full h-full rounded-xl overflow-hidden shadow-lg ${cardStateClass} transition-all duration-500 ease-out`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1280px) 260px, 23vw"
                className="object-cover rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section ref={sectionRef} className="py-16 bg-white overflow-x-clip">
      <div className="max-w-6xl mx-auto px-6">
        {/* Desktop layout (lg and up): straight row -> spread apart into left/right tilted stacks */}
        <div
          ref={desktopContainerRef}
          className="hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-8"
        >
          {/* Left 2 overlapping tilted photos */}
          <div className="lg:col-span-4 grid grid-cols-12 items-start">
            {renderDesktopPhoto(0, "col-start-1 col-end-10 row-start-1 z-10")}
            {renderDesktopPhoto(
              1,
              "col-start-3 col-end-12 row-start-1 mt-[42%]"
            )}
          </div>

          {/* Center text */}
          <div
            style={desktopTextStyle}
            className="lg:col-span-4 text-center z-20 px-2"
          >
            <h2 className="text-3xl font-bold text-[#00418d] mb-4">
              Authenticate Skills,
              <br />
              Simplify Hiring
            </h2>
            <p className="text-gray-700">
              SkillKwiz ensures professionals are evaluated accurately in their
              chosen fields. Our secure testing centers provide authenticated
              skill assessments, giving you instant access to verified
              reports—eliminating the need for lengthy technical interviews.
            </p>
          </div>

          {/* Right 2 overlapping tilted photos */}
          <div className="lg:col-span-4 grid grid-cols-12 items-start">
            {renderDesktopPhoto(2, "col-start-4 col-end-13 row-start-1 z-10")}
            {renderDesktopPhoto(
              3,
              "col-start-2 col-end-11 row-start-1 mt-[42%]"
            )}
          </div>
        </div>

        {/* Tablet (md) and Mobile (< md) layout: text first, then responsive CSS Grid */}
        <div className="lg:hidden">
          <div
            style={mobileTextStyle}
            className="text-center max-w-xl mx-auto mb-10"
          >
            <h2 className="text-3xl font-bold text-[#00418d] mb-4">
              Authenticate Skills,
              <br />
              Simplify Hiring
            </h2>
            <p className="text-gray-700">
              SkillKwiz ensures professionals are evaluated accurately in their
              chosen fields. Our secure testing centers provide authenticated
              skill assessments, giving you instant access to verified
              reports—eliminating the need for lengthy technical interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-2 gap-6 md:gap-8 max-w-2xl mx-auto">
            {PHOTOS.map((photo, index) => (
              <div
                key={photo.src}
                className="w-full max-w-[260px] min-[380px]:max-w-none mx-auto"
              >
                <div style={getMobilePhotoStyle(index)}>
                  <div
                    className={
                      isFloating ? "md:motion-safe:animate-float-slow" : ""
                    }
                    style={
                      isFloating
                        ? {
                            animationDuration: `${photo.floatDurationSec}s`,
                            animationDelay: `${photo.floatDelaySec}s`,
                          }
                        : undefined
                    }
                  >
                    <div
                      className={`relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-md transition-all duration-500 ease-out ${photo.tabletTiltClass} md:[@media(hover:hover)]:hover:rotate-0 md:[@media(hover:hover)]:hover:scale-105 md:[@media(hover:hover)]:hover:-translate-y-2 md:[@media(hover:hover)]:hover:shadow-2xl`}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 768px) 38vw, (min-width: 380px) 44vw, 260px"
                        className="object-cover rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
