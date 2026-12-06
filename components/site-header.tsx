"use client";

import Link from "next/link";
import Image from "next/image";
import { LogOut, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useDemoAuth } from "@/contexts/demo-auth-context";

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
  { delay: 0.03, x: -10, y: -135, rotate: 6, scale: 0.82 },
  { delay: 0.06, x: 0, y: -120, rotate: -5, scale: 0.84 },
  { delay: 0.09, x: 10, y: -140, rotate: 8, scale: 0.8 },
  { delay: 0.12, x: 18, y: -115, rotate: -6, scale: 0.84 },
  { delay: 0.15, x: 26, y: -130, rotate: 5, scale: 0.82 },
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

function hasScrolledPastTopZone(isHome: boolean): boolean {
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
  if (isHome) {
    const dollsEl = document.getElementById("hero-call-center");
    if (dollsEl) {
      return dollsEl.getBoundingClientRect().top <= 60;
    }
    return scrollY > 450;
  }
  return scrollY > 200;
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

  const { isSignedIn, signOut } = useDemoAuth();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const setNavVisibility = (visible: boolean) => {
    isNavVisibleRef.current = visible;
    setIsNavVisible(visible);
  };

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    setNavVisibility(true);
    setIsMenuOpen(false);
    lastScrollYRef.current = window.scrollY;
    revealedAtScrollYRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY =
        window.scrollY || document.documentElement.scrollTop || 0;
      const prevScrollY = lastScrollYRef.current;

      if (!hasScrolledPastTopZone(isHome)) {
        revealedAtScrollYRef.current = null;
        if (!isNavVisibleRef.current) {
          setNavVisibility(true);
        }
      } else if (currentScrollY > prevScrollY) {
        // Past the top hero/header zone and user scrolls down: break apart and disappear upward
        const msSinceReveal = Date.now() - revealedAtTimeRef.current;
        const revealY = revealedAtScrollYRef.current;
        if (
          isNavVisibleRef.current &&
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

      // Keep navbar visible/untouched inside the opening top zone
      if (isNavVisibleRef.current && !hasScrolledPastTopZone(isHome)) {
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

      if (isNavVisibleRef.current && !hasScrolledPastTopZone(isHome)) {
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

  const handleSignUpClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    setIsMenuOpen(false);
    if (isHome) {
      event.preventDefault();
      if (window.location.hash !== "#signup") {
        window.history.replaceState(null, "", "#signup");
      }
      window.dispatchEvent(new Event("skillkwiz:open-signup"));
    }
  };

  const handleSignOutClick = () => {
    setIsMenuOpen(false);
    signOut();
  };

  return (
    <header
      style={{ pointerEvents: isNavVisible ? "auto" : "none" }}
      className="w-full fixed top-3 left-0 z-50 px-2 sm:px-0"
    >
      <motion.nav
        aria-label="Main navigation"
        initial={false}
        animate={{
          backgroundColor: isNavVisible
            ? "rgba(130, 71, 181, 1)"
            : "rgba(130, 71, 181, 0)",
          boxShadow: isNavVisible
            ? "0 10px 25px -5px rgba(88, 28, 135, 0.35)"
            : "0 0 0 0 rgba(0, 0, 0, 0)",
        }}
        transition={{
          duration: isNavVisible ? 0.18 : 0.1,
          delay: isNavVisible ? 0.34 : 0,
        }}
        className="flex flex-col w-full md:w-11/12 lg:w-4/5 xl:w-3/4 max-w-5xl mx-auto text-white rounded-3xl relative"
      >
        <div className="flex items-center justify-between md:justify-evenly pl-3 pr-3 sm:px-4 py-1.5 gap-2">
          {/* Mobile Logo Piece */}
          <motion.div
            initial={false}
            animate={getPieceAnimation(
              isNavVisible,
              MOBILE_PIECES[0],
              MOBILE_PIECES.length,
              0
            )}
            className="md:hidden bg-[#8247b5] rounded-2xl shrink-0"
          >
            <Link
              href="/"
              aria-label="SkillKwiz — How much do you know ?"
              className="flex items-center py-1"
            >
              <Image
                src="/images/logo.svg"
                alt="SkillKwiz — How much do you know ?"
                width={452}
                height={118}
                priority
                className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_1px_2px_rgba(255,255,255,0.28)]"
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
            className="md:hidden bg-[#8247b5] rounded-2xl p-1.5 z-20"
          >
            <button
              type="button"
              className="text-white focus:outline-none flex items-center justify-center p-1"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </motion.div>

          {/* Desktop Navigation Pieces */}
          <div className="hidden md:flex md:items-center md:justify-between md:flex-1 gap-2">
            <motion.div
              initial={false}
              animate={getPieceAnimation(
                isNavVisible,
                DESKTOP_PIECES[0],
                DESKTOP_PIECES.length,
                0
              )}
              className="bg-[#8247b5] rounded-2xl shrink-0"
            >
              <Link
                href="/"
                aria-label="SkillKwiz — How much do you know ?"
                className="flex items-center py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              >
                <Image
                  src="/images/logo.svg"
                  alt="SkillKwiz — How much do you know ?"
                  width={452}
                  height={118}
                  priority
                  className="h-14 lg:h-[72px] w-auto object-contain drop-shadow-[0_1px_2px_rgba(255,255,255,0.28)]"
                />
              </Link>
            </motion.div>

            <div className="flex flex-1 items-center justify-evenly px-2 lg:px-4">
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
                    className="bg-[#8247b5] rounded-2xl"
                  >
                    <Link
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`relative group block py-3.5 px-2.5 md:px-3.5 lg:px-5 text-sm md:text-base whitespace-nowrap transition-colors duration-200 ${
                        isActive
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
                          className="absolute left-0 bottom-1 w-full h-0.5 bg-gradient-to-r from-[#48caed] to-[#f6c648]"
                        />
                      ) : (
                        <span className="absolute left-0 bottom-1 w-full h-0.5 bg-gradient-to-r from-[#48caed] to-[#f6c648] transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={false}
              animate={getPieceAnimation(
                isNavVisible,
                DESKTOP_PIECES[5],
                DESKTOP_PIECES.length,
                5
              )}
              className="bg-[#8247b5] rounded-2xl shrink-0"
            >
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={handleSignOutClick}
                  className="inline-flex items-center justify-center gap-1.5 bg-white text-[#8247b5] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors hover:bg-yellow-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 shrink-0"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/#signup"
                  onClick={handleSignUpClick}
                  className="inline-flex items-center justify-center bg-[#f73e5d] text-white px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 shrink-0"
                >
                  Sign Up
                </Link>
              )}
            </motion.div>
          </div>
        </div>

        {/* Mobile Purple Navigation Drawer */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden flex flex-col items-center py-4 px-5 bg-[#8247b5] rounded-b-3xl rounded-t-3xl absolute top-0 left-0 w-full pt-16 shadow-xl z-10"
            >
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative group py-3 text-base w-full text-center transition-colors duration-200 ${
                      isActive
                        ? "text-yellow-400 font-semibold"
                        : "text-white hover:text-yellow-200"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span>{link.label}</span>
                    <span className="absolute left-1/4 right-1/4 bottom-0 w-1/2 h-0.5 bg-gradient-to-r from-[#48caed] to-[#f6c648] transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </Link>
                );
              })}

              {isSignedIn ? (
                <button
                  type="button"
                  onClick={handleSignOutClick}
                  className="mt-3 inline-flex items-center justify-center gap-2 bg-white text-[#8247b5] px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-yellow-100 transition-colors"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/#signup"
                  onClick={handleSignUpClick}
                  className="mt-3 inline-flex items-center justify-center bg-[#f73e5d] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Sign Up
                </Link>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}
