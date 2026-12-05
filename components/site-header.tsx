"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
];

export default function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    setIsMenuOpen(false);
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

  const handleSignUpClick = () => {
    setIsMenuOpen(false);
    if (isHome) {
      window.dispatchEvent(new Event("skillkwiz:open-signup"));
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[var(--header-h)] flex items-center justify-between gap-4">
        {/* Official Brand Logo Asset (single responsive instance) */}
        <Link
          href="/"
          aria-label="SkillKwiz — How much do you know ?"
          className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69226F] focus-visible:ring-offset-2 rounded-md"
        >
          <Image
            src="/images/logo.svg"
            alt="SkillKwiz — How much do you know ?"
            width={452}
            height={118}
            priority
            className="h-11 sm:h-12 md:h-14 w-auto object-contain shrink-0"
          />
        </Link>

        {/* Desktop Navigation + Sign Up */}
        <div className="hidden md:flex items-center gap-6 lg:gap-8 ml-auto">
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-6 lg:gap-8"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative group py-2 text-[15px] lg:text-base font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69226F] focus-visible:ring-offset-2 rounded-sm ${
                    isActive
                      ? "text-[#b04a85] font-semibold"
                      : "text-[#444] hover:text-[#69226F]"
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
                      className="absolute left-0 bottom-0 w-full h-0.5 bg-gradient-to-r from-[#2a8bea] to-[#f6c648]"
                    />
                  ) : (
                    <span className="absolute left-0 bottom-0 w-full h-0.5 bg-gradient-to-r from-[#2a8bea] to-[#f6c648] transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  )}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/#signup"
            onClick={handleSignUpClick}
            className="inline-flex items-center justify-center bg-[#f73e5d] text-white px-5 py-2.5 rounded-full text-[15px] font-medium whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] focus-visible:ring-offset-2 shrink-0"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg text-gray-800 hover:bg-gray-100 hover:text-[#69226F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69226F] transition-colors"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Full-Width White Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden absolute top-full inset-x-0 bg-white border-b border-gray-100 shadow-lg px-4 sm:px-6 py-4 flex flex-col gap-1"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={`py-3 px-3 rounded-lg text-base font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-[#b04a85] font-semibold bg-pink-50/50"
                      : "text-[#444] hover:text-[#69226F] hover:bg-gray-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/#signup"
              onClick={handleSignUpClick}
              className="mt-2 inline-flex items-center justify-center bg-[#f73e5d] text-white px-6 py-2.5 rounded-full text-base font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00418d] focus-visible:ring-offset-2"
            >
              Sign Up
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
