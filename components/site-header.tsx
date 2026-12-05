"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
];

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, option, label, video[controls], audio[controls], [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="combobox"], [contenteditable="true"]';

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(INTERACTIVE_SELECTOR));
}

const DESKTOP_PIECES = [
  { delay: 0.0, x: -24, y: -115, rotate: -7, scale: 0.84 },
  { delay: 0.03, x: -8, y: -135, rotate: 6, scale: 0.82 },
  { delay: 0.06, x: 4, y: -120, rotate: -5, scale: 0.84 },
  { delay: 0.09, x: 14, y: -140, rotate: 8, scale: 0.8 },
  { delay: 0.12, x: 24, y: -110, rotate: -6, scale: 0.84 },
  { delay: 0.15, x: 30, y: -125, rotate: 5, scale: 0.84 },
];

const MOBILE_PIECES = [
  { delay: 0.0, x: -18, y: -115, rotate: -6, scale: 0.85 },
  { delay: 0.05, x: 18, y: -125, rotate: 7, scale: 0.85 },
];

function getPieceAnimation(
  visible: boolean,
  piece: { delay: number; x: number; y: number; rotate: number; scale: number },
  totalPieces: number,
  index: number
) {
  if (visible) {
    return {
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.45,
        delay: (totalPieces - 1 - index) * 0.03,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    };
  }
  return {
    x: piece.x,
    y: piece.y,
    rotate: piece.rotate,
    scale: piece.scale,
    opacity: 0,
    transition: {
      duration: 0.38,
      delay: piece.delay,
      ease: [0.4, 0, 0.2, 1] as const,
    },
  };
}

function hasDollsReachedTop(): boolean {
  const dollsEl = document.getElementById("hero-call-center");
  if (dollsEl) {
    return dollsEl.getBoundingClientRect().top <= 60;
  }
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
  return scrollY > 450;
}

export default function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const isNavVisibleRef = useRef(true);
  const lastScrollYRef = useRef(0);
  const revealedAtScrollYRef = useRef<number | null>(null);
  const revealedAtTimeRef = useRef<number>(0);
  const lastToggleTimeRef = useRef<number>(0);
  const lastPressRef = useRef<{ time: number; x: number; y: number } | null>(
    null
  );

  const setNavVisibility = (visible: boolean) => {
    isNavVisibleRef.current = visible;
    setIsNavVisible(visible);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    setNavVisibility(true);
    setIsMenuOpen(false);
    lastScrollYRef.current = window.scrollY;
    revealedAtScrollYRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (!isHome) return;

    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY =
        window.scrollY || document.documentElement.scrollTop || 0;
      const prevScrollY = lastScrollYRef.current;

      if (!hasDollsReachedTop()) {
        revealedAtScrollYRef.current = null;
        setNavVisibility(true);
      } else if (currentScrollY > prevScrollY) {
        // White doll with headphones has reached the top and user scrolls down: disappear faster
        const msSinceReveal = Date.now() - revealedAtTimeRef.current;
        const revealY = revealedAtScrollYRef.current;
        if (
          msSinceReveal > 600 &&
          (revealY === null || currentScrollY > revealY + 50)
        ) {
          revealedAtScrollYRef.current = null;
          setNavVisibility(false);
          setIsMenuOpen(false);
        }
      }

      lastScrollYRef.current = currentScrollY;
    };

    const toggleOnDoublePress = (target: EventTarget | null) => {
      if (isInteractiveTarget(target)) return;

      // Keep navbar enabled/untouched until the white doll with headphones reaches the top
      if (isNavVisibleRef.current && !hasDollsReachedTop()) {
        lastPressRef.current = null;
        return;
      }

      const now = Date.now();
      if (now - lastToggleTimeRef.current < 350) return;

      lastToggleTimeRef.current = now;
      lastPressRef.current = null;

      const scrollY =
        window.scrollY || document.documentElement.scrollTop || 0;
      const nextVisible = !isNavVisibleRef.current;
      if (nextVisible) {
        revealedAtScrollYRef.current = scrollY;
        revealedAtTimeRef.current = now;
      } else {
        revealedAtScrollYRef.current = null;
        setIsMenuOpen(false);
      }
      setNavVisibility(nextVisible);
    };

    const handleDoubleClick = (e: MouseEvent) => {
      toggleOnDoublePress(e.target);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;

      if (isNavVisibleRef.current && !hasDollsReachedTop()) {
        lastPressRef.current = null;
        return;
      }

      const now = Date.now();
      const prev = lastPressRef.current;

      if (
        prev &&
        now - prev.time <= 450 &&
        Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= 60
      ) {
        toggleOnDoublePress(e.target);
      } else {
        lastPressRef.current = {
          time: now,
          x: e.clientX,
          y: e.clientY,
        };
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("dblclick", handleDoubleClick, true);
    document.addEventListener("pointerup", handlePointerUp, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("dblclick", handleDoubleClick, true);
      document.removeEventListener("pointerup", handlePointerUp, true);
    };
  }, [isHome]);

  return (
    <div
      style={{ pointerEvents: isNavVisible ? "auto" : "none" }}
      className="w-full fixed top-3 left-0 z-50"
    >
      <motion.nav
        initial={false}
        animate={{
          backgroundColor: isNavVisible
            ? "rgba(51, 95, 146, 1)"
            : "rgba(51, 95, 146, 0)",
        }}
        transition={{
          duration: isNavVisible ? 0.18 : 0.1,
          delay: isNavVisible ? 0.34 : 0,
        }}
        className="flex flex-col w-full md:w-11/12 lg:w-4/5 xl:w-3/4 max-w-5xl mx-auto text-white rounded-3xl"
      >
        <div className="flex items-center justify-between md:justify-evenly pl-[15px] pr-4 py-1.5">
          {/* Mobile Logo Piece */}
          <motion.div
            initial={false}
            animate={getPieceAnimation(
              isNavVisible,
              MOBILE_PIECES[0],
              MOBILE_PIECES.length,
              0
            )}
            className="md:hidden bg-[#335f92] rounded-2xl shrink-0"
          >
            <Link
              href="/"
              aria-label="SkillKwiz Home"
              className="flex items-center py-1"
            >
              <Image
                src="/images/logo.svg"
                alt="SkillKwiz — How much do you know?"
                width={452}
                height={118}
                priority
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
          </motion.div>

          {/* Mobile Menu Button Piece */}
          <motion.div
            initial={false}
            animate={getPieceAnimation(
              isNavVisible,
              MOBILE_PIECES[1],
              MOBILE_PIECES.length,
              1
            )}
            className="md:hidden bg-[#335f92] rounded-2xl p-1.5 z-20"
          >
            <button
              className="text-white focus:outline-none flex items-center justify-center"
              onClick={toggleMenu}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </motion.div>

          {/* Desktop Navigation Pieces */}
          <div className="hidden md:flex md:items-center md:justify-between md:flex-1">
            <motion.div
              initial={false}
              animate={getPieceAnimation(
                isNavVisible,
                DESKTOP_PIECES[0],
                DESKTOP_PIECES.length,
                0
              )}
              className="bg-[#335f92] rounded-2xl shrink-0"
            >
              <Link
                href="/"
                aria-label="SkillKwiz Home"
                className="flex items-center py-1"
              >
                <Image
                  src="/images/logo.svg"
                  alt="SkillKwiz — How much do you know?"
                  width={452}
                  height={118}
                  priority
                  className="h-16 lg:h-20 w-auto object-contain"
                />
              </Link>
            </motion.div>

            <div className="flex flex-1 items-center justify-evenly pl-4 md:pl-6 lg:pl-10 pr-2">
              {navLinks.map((link, idx) => {
                const isActive = pathname === link.href;
                const pieceIdx = idx + 1;
                return (
                  <motion.div
                    key={link.href}
                    initial={false}
                    animate={getPieceAnimation(
                      isNavVisible,
                      DESKTOP_PIECES[pieceIdx],
                      DESKTOP_PIECES.length,
                      pieceIdx
                    )}
                    className="bg-[#335f92] rounded-2xl"
                  >
                    <Link
                      href={link.href}
                      className={`relative group block py-4 px-3 md:px-5 lg:px-7 text-sm md:text-base lg:text-lg whitespace-nowrap transition-colors duration-300 ${isActive
                          ? "text-yellow-400 font-semibold"
                          : "text-white hover:text-yellow-200"
                        }`}
                    >
                      <span>{link.label}</span>
                      {isActive ? (
                        <motion.span
                          layoutId="nav-active-underline"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute left-0 bottom-0 w-full h-0.5 bg-gradient-to-r from-blue-400 to-yellow-400"
                        />
                      ) : (
                        <span className="absolute left-0 bottom-0 w-full h-0.5 bg-gradient-to-r from-blue-600 to-yellow-400 transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div
                initial={false}
                animate={getPieceAnimation(
                  isNavVisible,
                  DESKTOP_PIECES[5],
                  DESKTOP_PIECES.length,
                  5
                )}
                className="bg-[#335f92] rounded-2xl"
              >
                <Link
                  href="/#signup"
                  onClick={() => {
                    if (isHome) {
                      window.dispatchEvent(new Event("skillkwiz:open-signup"));
                    }
                  }}
                  className="inline-flex items-center justify-center bg-[#f73e5d] text-white px-4 py-2 rounded-full text-sm md:text-base font-medium whitespace-nowrap transition-opacity [@media(hover:hover)]:hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648]"
                >
                  Sign Up
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden flex flex-col items-center py-4 bg-[#335f92] rounded-b-3xl absolute top-0 left-0 w-full pt-16 shadow-lg"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative group py-3 text-lg w-full text-center transition-colors duration-200 ${pathname === link.href
                      ? "text-yellow-400 font-semibold"
                      : "text-white"
                    }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span>{link.label}</span>
                  <span className="absolute left-1/4 right-1/4 bottom-0 w-1/2 h-0.5 bg-gradient-to-r from-blue-600 to-yellow-400 transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                </Link>
              ))}
              <Link
                href="/#signup"
                onClick={() => {
                  setIsMenuOpen(false);
                  if (isHome) {
                    window.dispatchEvent(new Event("skillkwiz:open-signup"));
                  }
                }}
                className="mt-2 inline-flex items-center justify-center bg-[#f73e5d] text-white px-6 py-2 rounded-full text-base font-medium"
              >
                Sign Up
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}
