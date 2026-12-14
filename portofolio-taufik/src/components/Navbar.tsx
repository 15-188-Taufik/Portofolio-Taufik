"use client";

import Link from "next/link";
import { useState, useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  isSoundMuted,
  playButtonClick,
  subscribeSoundMute,
  toggleSoundMuted,
} from "@/lib/sound-effects";

const NAV_ITEMS = ["Home", "About", "Projects", "Contact"] as const;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const muted = useSyncExternalStore(
    subscribeSoundMute,
    isSoundMuted,
    () => false
  );
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    setMobileMenuOpen(false);
    playButtonClick();
    if (pathname === "/") {
      e.preventDefault();
      const element = document.getElementById(targetId);
      if (element) {
        const offset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });

        window.history.pushState(null, "", `#${targetId}`);
      }
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled || mobileMenuOpen ? "glass-nav py-4" : "bg-transparent py-6"
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center max-w-6xl">
        <Link
          href="/"
          onClick={() => playButtonClick()}
          className="text-xl font-heading font-black tracking-widest text-white hover:text-[#CFB53B] transition"
        >
          TAUFIK<span className="text-[#CFB53B]">.</span>
        </Link>

        <div className="flex items-center gap-4 md:gap-8">
          {/* Desktop Menu */}
          <nav aria-label="Navigasi utama" className="hidden md:block">
            <ul className="flex gap-8 text-sm font-medium tracking-wide text-gray-300">
              {NAV_ITEMS.map((item) => (
                <li key={item}>
                  <a
                    href={`/#${item.toLowerCase()}`}
                    onClick={(e) => handleScrollToSection(e, item.toLowerCase())}
                    className="hover:text-white transition relative group cursor-pointer"
                  >
                    {item}
                    <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#CFB53B] transition-all duration-300 group-hover:w-full"></span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Sound Effects Toggle */}
          <button
            type="button"
            onClick={() => toggleSoundMuted()}
            aria-label={muted ? "Aktifkan efek suara" : "Matikan efek suara"}
            aria-pressed={!muted}
            title={muted ? "Sound Effects: Off" : "Sound Effects: On"}
            className={`p-2 rounded-full border transition cursor-pointer ${
              muted
                ? "border-white/10 text-gray-500 hover:text-gray-300 hover:border-white/25"
                : "border-[#CFB53B]/40 text-[#CFB53B] bg-[#CFB53B]/10 hover:bg-[#CFB53B]/20"
            }`}
          >
            {muted ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
                />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                />
              </svg>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label="Toggle navigation menu"
            onClick={() => {
              playButtonClick();
              setMobileMenuOpen((prev) => !prev);
            }}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Navigasi mobile"
          className="md:hidden border-t border-white/10 mt-4 px-6 py-4"
        >
          <ul className="flex flex-col gap-4 text-sm font-medium text-gray-300">
            {NAV_ITEMS.map((item) => (
              <li key={item}>
                <a
                  href={`/#${item.toLowerCase()}`}
                  onClick={(e) => handleScrollToSection(e, item.toLowerCase())}
                  className="block py-1 hover:text-[#CFB53B] transition"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
