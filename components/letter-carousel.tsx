"use client";

import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import RevealOnScroll from "@/components/reveal-on-scroll";

interface CarouselSlide {
  title: string;
  image: string;
  alt: string;
  fit: "contain" | "cover";
}

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    title: "Skill Assessment",
    image: "/images/homepage/Carousel/drivers-license.webp",
    alt: "Skill Assessment verification cards illustration",
    fit: "contain",
  },
  {
    title: "Quiz Excellence",
    image: "/images/homepage/Carousel/pick-laptop.webp",
    alt: "Candidate selection for Quiz Excellence illustration",
    fit: "contain",
  },
  {
    title: "Learning Journey",
    image: "/images/homepage/Carousel/secure-center.webp",
    alt: "Secure assessment testing center workstations illustration",
    fit: "contain",
  },
  {
    title: "Hiring Simplified",
    image: "/images/homepage/Carousel/skill-library.webp",
    alt: "Tested seal and stacked books Skill Library illustration",
    fit: "contain",
  },
];

const AUTO_ADVANCE_MS = 6000;
const SWIPE_THRESHOLD_PX = 50;
const CLICK_DEBOUNCE_MS = 80;

export default function LetterCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);
  const [isSwiping, setIsSwiping] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const lastInteractionRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(
    null
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPrefersReducedMotion(mediaQuery.matches);
    syncMotion();
    mediaQuery.addEventListener("change", syncMotion);
    return () => mediaQuery.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocumentHidden(document.visibilityState === "hidden");
    };
    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const navigateByUser = useCallback((nextIndex: number) => {
    const now = Date.now();
    if (now - lastInteractionRef.current < CLICK_DEBOUNCE_MS) {
      return;
    }
    lastInteractionRef.current = now;

    const total = CAROUSEL_SLIDES.length;
    const normalized = ((nextIndex % total) + total) % total;
    setCurrentSlide(normalized);
    setAnnouncement(
      `Slide ${normalized + 1} of ${total}: ${CAROUSEL_SLIDES[normalized].title}`
    );
  }, []);

  const goToNext = useCallback(() => {
    navigateByUser(currentSlide + 1);
  }, [currentSlide, navigateByUser]);

  const goToPrev = useCallback(() => {
    navigateByUser(currentSlide - 1);
  }, [currentSlide, navigateByUser]);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      isHovered ||
      isFocusedWithin ||
      isDocumentHidden ||
      isSwiping
    ) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(interval);
  }, [
    prefersReducedMotion,
    isHovered,
    isFocusedWithin,
    isDocumentHidden,
    isSwiping,
  ]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToNext();
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocusedWithin(false);
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (
      event.target instanceof Element &&
      event.target.closest("button, a, input, select, textarea")
    ) {
      return;
    }
    pointerStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
    };
    setIsSwiping(true);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    setIsSwiping(false);

    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
    setIsSwiping(false);
  };

  return (
    <RevealOnScroll
      direction="up"
      distancePx={20}
      className="max-w-7xl mx-auto px-4 sm:px-6"
    >
      <section
        id="highlights"
        role="region"
        aria-roledescription="carousel"
        aria-label="SkillKwiz highlights"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocusedWithin(true)}
        onBlur={handleBlur}
        className="relative overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg scroll-mt-[var(--header-h,96px)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] focus-visible:ring-offset-4"
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        <div
          style={{ touchAction: "pan-y" }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="relative h-[300px] sm:h-[360px] lg:h-[440px] w-full select-none"
        >
          {CAROUSEL_SLIDES.map((slide, index) => {
            const isActive = index === currentSlide;
            const inactiveOffset =
              index < currentSlide ? "-translate-x-6" : "translate-x-6";

            return (
              <div
                key={slide.title}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${CAROUSEL_SLIDES.length}`}
                aria-hidden={!isActive}
                inert={!isActive}
                className={`absolute inset-0 flex h-full w-full flex-col bg-white md:block transition-[transform,opacity] [transition-duration:600ms] ease-in-out motion-reduce:transition-opacity motion-reduce:[transition-duration:300ms] motion-reduce:translate-x-0 ${
                  isActive
                    ? "z-[2] translate-x-0 opacity-100 pointer-events-auto"
                    : `z-[1] ${inactiveOffset} opacity-0 pointer-events-none`
                }`}
              >
                {/* Illustration: top 45% on mobile, right-aligned 56% on desktop */}
                <div className="relative h-[45%] w-full shrink-0 px-12 pt-3 md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[56%] md:px-4 md:py-6 md:pr-14">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 767px) 85vw, 56vw"
                    priority={index === 0}
                    className={
                      slide.fit === "cover"
                        ? "object-cover object-center"
                        : "object-contain object-center md:object-right"
                    }
                  />
                </div>

                {/* Soft white-to-transparent left blend for title legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden w-[48%] bg-gradient-to-r from-white via-white/90 to-transparent md:block"
                />

                {/* Slide Title */}
                <div className="relative z-[2] flex flex-1 items-center justify-center px-14 pb-10 pt-2 md:h-full md:w-[44%] md:max-w-[44%] md:justify-start md:pl-16 lg:pl-20 md:pr-4 md:py-12">
                  <h3 className="text-center md:text-left text-2xl min-[400px]:text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-[#00418d] bg-gradient-to-r from-[#2a8bea] to-[#f6c648] bg-clip-text supports-[background-clip:text]:text-transparent">
                    {slide.title}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={goToPrev}
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-[#00418d] shadow-md transition-colors hover:bg-[#eef6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] focus-visible:ring-offset-2 motion-reduce:transition-none"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={goToNext}
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-[#00418d] shadow-md transition-colors hover:bg-[#eef6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] focus-visible:ring-offset-2 motion-reduce:transition-none"
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Indicator Dots */}
        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {CAROUSEL_SLIDES.map((_, index) => {
            const isActive = index === currentSlide;
            return (
              <button
                key={index}
                type="button"
                onClick={() => navigateByUser(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] focus-visible:ring-offset-2 ${
                  isActive
                    ? "w-8 bg-[#f73e5d]"
                    : "w-2.5 bg-[#00418d]/30 hover:bg-[#00418d]/50"
                }`}
              />
            );
          })}
        </div>
      </section>
    </RevealOnScroll>
  );
}
