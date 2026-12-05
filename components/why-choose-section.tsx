"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type CardId = "left" | "center" | "right";

interface WhyChooseCard {
  id: CardId;
  title: string;
  description: string;
  gifSrc: string;
  entranceDelayMs: number;
}

const CARDS: WhyChooseCard[] = [
  {
    id: "left",
    title: "Skill Library",
    description:
      "Access our extensive library of skill assessments covering technical, professional, and soft skills for comprehensive candidate evaluation.",
    gifSrc: "/images/homepage/books.gif",
    entranceDelayMs: 0,
  },
  {
    id: "center",
    title: "Secure Testing",
    description:
      "Our testing is done in secure content-aware environments. Candidates are authenticated through multiple identification layers including biometric verification such as facial recognition, security numbers, which are then periodically validated throughout the test.",
    gifSrc: "/images/homepage/guard.gif",
    entranceDelayMs: 150,
  },
  {
    id: "right",
    title: "Flexible Pricing",
    description:
      "Our pricing model is designed to scale with your needs. Pay only for what you use with our credit-based system. Larger organizations can benefit from our Enterprise plan with unlimited testing and custom features.",
    gifSrc: "/images/homepage/dollar.gif",
    entranceDelayMs: 300,
  },
];

export default function WhyChooseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const fanContainerRef = useRef<HTMLDivElement | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [active, setActive] = useState<CardId | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [hasSettled, setHasSettled] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isLg, setIsLg] = useState(true);
  const [supportsHover, setSupportsHover] = useState(true);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lgQuery = window.matchMedia("(min-width: 1024px)");
    const hoverQuery = window.matchMedia("(hover: hover)");

    const syncPreferences = () => {
      const reduced = reducedQuery.matches;
      setPrefersReducedMotion(reduced);
      if (reduced) {
        setHasEntered(true);
        setHasSettled(true);
      }
      setIsLg(lgQuery.matches);
      setSupportsHover(hoverQuery.matches);
    };

    syncPreferences();
    reducedQuery.addEventListener("change", syncPreferences);
    lgQuery.addEventListener("change", syncPreferences);
    hoverQuery.addEventListener("change", syncPreferences);

    return () => {
      reducedQuery.removeEventListener("change", syncPreferences);
      lgQuery.removeEventListener("change", syncPreferences);
      hoverQuery.removeEventListener("change", syncPreferences);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            setHasEntered(true);
            settleTimer = setTimeout(() => {
              setHasSettled(true);
            }, 1050);
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!active) return;

    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (
        fanContainerRef.current &&
        !fanContainerRef.current.contains(e.target as Node)
      ) {
        setActive(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [active]);

  const getDesktopCardStyle = (
    id: CardId,
    entranceDelayMs: number
  ): React.CSSProperties => {
    const restX = id === "left" ? (isLg ? -155 : -125) : id === "right" ? (isLg ? 155 : 125) : 0;
    const restY = id === "center" ? 0 : 16;
    const restRotate = id === "left" ? (isLg ? -25 : -20) : id === "right" ? (isLg ? 25 : 20) : 0;

    let translateX = restX;
    let translateY = restY;
    let rotate = restRotate;
    let scale = 1;
    let opacity = 1;

    if (!hasEntered && !prefersReducedMotion) {
      translateX = 0;
      translateY = 20;
      rotate = 0;
      scale = 0.92;
      opacity = 0;
    } else if (active === "left") {
      if (id === "left") {
        translateX = isLg ? -235 : -215;
        translateY = -4;
        rotate = 0;
        scale = 1.05;
      } else if (id === "center") {
        translateX = 45;
        translateY = 6;
        rotate = 0;
        scale = 0.95;
        opacity = 0.82;
      }
    } else if (active === "right") {
      if (id === "right") {
        translateX = isLg ? 235 : 215;
        translateY = -4;
        rotate = 0;
        scale = 1.05;
      } else if (id === "center") {
        translateX = -45;
        translateY = 6;
        rotate = 0;
        scale = 0.95;
        opacity = 0.82;
      }
    } else if (active === "center") {
      if (id === "center") {
        translateY = -8;
        scale = 1.02;
      }
    }

    const transform = `translate3d(calc(-50% + ${translateX}px), ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`;

    if (prefersReducedMotion) {
      return { opacity: 1, transform };
    }

    return {
      opacity,
      transform,
      transitionProperty: "transform, opacity",
      transitionDuration: "700ms",
      transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
      transitionDelay: !hasSettled ? `${entranceDelayMs}ms` : "0ms",
      willChange: "transform, opacity",
    };
  };

  const getDesktopCardZIndex = (id: CardId): number => {
    if (active === id) return 30;
    if (id === "center") return 20;
    return 10;
  };

  const getMobileCardStyle = (entranceDelayMs: number): React.CSSProperties => {
    if (prefersReducedMotion) {
      return { opacity: 1, transform: "none" };
    }
    return {
      opacity: hasEntered ? 1 : 0,
      transform: hasEntered
        ? "translate3d(0, 0, 0)"
        : "translate3d(0, 20px, 0)",
      transitionProperty: "transform, opacity",
      transitionDuration: "700ms",
      transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
      transitionDelay: `${entranceDelayMs}ms`,
    };
  };

  return (
    <section ref={sectionRef} className="py-16 text-white relative overflow-hidden">
      {/* Main container with blue background in the middle and white sides */}
      <div className="absolute inset-0 flex">
        {/* Middle section with blue backgrounds */}
        <div className="w-[100%] relative">
          {/* Top blue background */}
          <div className="absolute top-0 left-0 right-0 h-[40%]">
            <img
              src="/images/homepage/why_choose_banner_2.png"
              alt=""
              width={1920}
              height={600}
              className="w-full h-full object-cover"
              aria-hidden="true"
            />
          </div>

          {/* Bottom blue background with globe */}
          <div className="absolute bottom-0 left-0 right-0 h-[40%]">
            <img
              src="/images/homepage/why_choose_banner_2.png"
              alt=""
              width={1920}
              height={600}
              className="w-full h-full object-cover"
              aria-hidden="true"
            />

            {/* Globe animation on bottom background */}
            <div className="absolute inset-0 flex justify-center items-center opacity-60">
              <img
                src="/images/homepage/home_globe.gif"
                alt=""
                width={672}
                height={672}
                className="w-full max-w-2xl"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <h2 className="text-3xl font-bold text-center mb-2">
          Why Choose{" "}
          <span className="text-white">
            Skill<span className="text-[#f73e5d]">Kwiz</span>
          </span>{" "}
          ?
        </h2>
        <p className="text-center max-w-3xl mx-auto mb-12 text-sm">
          Discover our unique value propositions designed to enhance your
          recruitment strategy.
          <br />
          Experience the difference SkillKwiz can make in your organization.
        </p>

        {/* Desktop & Tablet Fanned Interactive Cards */}
        <div
          ref={fanContainerRef}
          className="hidden md:block relative min-h-[410px] lg:min-h-[430px] mb-12"
        >
          {CARDS.map((card) => {
            const isActive = active === card.id;
            return (
              <div
                key={card.id}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={card.title}
                onPointerDown={(e) => {
                  lastPointerTypeRef.current = e.pointerType;
                }}
                onPointerEnter={(e) => {
                  if (supportsHover && e.pointerType === "mouse") {
                    setActive(card.id);
                  }
                }}
                onPointerLeave={(e) => {
                  if (supportsHover && e.pointerType === "mouse") {
                    setActive((prev) => (prev === card.id ? null : prev));
                  }
                }}
                onFocus={() => setActive(card.id)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setActive((prev) => (prev === card.id ? null : prev));
                  }
                }}
                onClick={() => {
                  if (lastPointerTypeRef.current !== "mouse") {
                    setActive((prev) => (prev === card.id ? null : card.id));
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActive((prev) => (prev === card.id ? null : card.id));
                  } else if (e.key === "Escape") {
                    setActive(null);
                  }
                }}
                style={{
                  ...getDesktopCardStyle(card.id, card.entranceDelayMs),
                  zIndex: getDesktopCardZIndex(card.id),
                }}
                className={`bg-white rounded-lg p-5 lg:p-6 text-black w-56 lg:w-64 min-h-[330px] lg:min-h-[350px] absolute left-1/2 top-4 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f7d03e] focus-visible:ring-offset-2 ${
                  isActive ? "shadow-2xl" : "shadow-lg"
                }`}
              >
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-[#c3dfff] rounded-full flex items-center justify-center overflow-hidden">
                    <img
                      src={card.gifSrc}
                      alt=""
                      width={80}
                      height={80}
                      className="w-20 h-20 object-cover"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <h3 className="text-[#00418d] text-xl font-bold text-center mb-3">
                  {card.title}
                </h3>
                <p className="text-gray-700 text-center text-sm">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile Stacked Cards (below md) */}
        <div className="md:hidden flex flex-col items-center gap-6 mb-12">
          {CARDS.map((card) => (
            <div
              key={card.id}
              style={getMobileCardStyle(card.entranceDelayMs)}
              className="bg-white rounded-lg p-6 text-black max-w-xs w-full shadow-lg"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-[#c3dfff] rounded-full flex items-center justify-center overflow-hidden">
                  <img
                    src={card.gifSrc}
                    alt=""
                    width={80}
                    height={80}
                    className="w-20 h-20 object-cover"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <h3 className="text-[#00418d] text-xl font-bold text-center mb-3">
                {card.title}
              </h3>
              <p className="text-gray-700 text-center text-sm">
                {card.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-8 md:mt-10 relative z-20">
          <h3 className="text-2xl font-bold mb-4">
            Join the Talent Revolution
          </h3>
          <p className="max-w-2xl mx-auto mb-8 text-sm">
            Take the first step towards transforming your hiring process. Make
            selections in line with our tried and tested platform.
          </p>
          <Link
            href="/services"
            className="inline-flex items-center justify-center bg-[#f7d03e] text-black px-8 py-3 rounded-md font-medium hover:bg-opacity-90 transition-all"
          >
            Get Started
          </Link>
        </div>
      </div>
    </section>
  );
}
