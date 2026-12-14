"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { playMeteorLaunch, playPhotoShift } from "@/lib/sound-effects";

interface AboutSectionProps {
  aboutImageUrl: string;
  aboutText?: string;
  cvUrl: string;
}

interface MeteorInstance {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

function MeteorOverlay({ meteor }: { meteor: MeteorInstance }) {
  const streakRef = useRef<HTMLDivElement>(null);
  const impactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dx = meteor.endX - meteor.startX;
    const dy = meteor.endY - meteor.startY;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    const streakAnim = streakRef.current?.animate(
      [
        {
          transform: `translate(${meteor.startX}px, ${meteor.startY}px) translate(-100%, -50%) rotate(${angleDeg}deg) scaleX(0.45)`,
          opacity: 0,
        },
        {
          transform: `translate(${meteor.startX + dx * 0.16}px, ${meteor.startY + dy * 0.16}px) translate(-100%, -50%) rotate(${angleDeg}deg) scaleX(1.15)`,
          opacity: 1,
          offset: 0.18,
        },
        {
          transform: `translate(${meteor.endX}px, ${meteor.endY}px) translate(-100%, -50%) rotate(${angleDeg}deg) scaleX(0.9)`,
          opacity: 1,
          offset: 0.88,
        },
        {
          transform: `translate(${meteor.endX + 14}px, ${meteor.endY - 10}px) translate(-100%, -50%) rotate(${angleDeg}deg) scaleX(0.25)`,
          opacity: 0,
        },
      ],
      {
        duration: 740,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      }
    );

    const impactAnim = impactRef.current?.animate(
      [
        {
          transform: `translate(${meteor.endX}px, ${meteor.endY}px) translate(-50%, -50%) scale(0.2)`,
          opacity: 0,
        },
        {
          transform: `translate(${meteor.endX}px, ${meteor.endY}px) translate(-50%, -50%) scale(0.95)`,
          opacity: 1,
          offset: 0.3,
        },
        {
          transform: `translate(${meteor.endX}px, ${meteor.endY}px) translate(-50%, -50%) scale(2.6)`,
          opacity: 0,
        },
      ],
      {
        duration: 520,
        delay: 590,
        easing: "ease-out",
        fill: "both",
      }
    );

    return () => {
      streakAnim?.cancel();
      impactAnim?.cancel();
    };
  }, [meteor]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      <div
        ref={streakRef}
        className="absolute top-0 left-0 flex items-center"
        style={{ width: "140px", height: "18px", transformOrigin: "right center" }}
      >
        <div className="meteor-tail w-full h-1 rounded-full" />
        <div className="w-3.5 h-3.5 -ml-1.5 rounded-full bg-white shadow-[0_0_16px_4px_rgba(255,244,79,0.95)] flex-shrink-0" />
      </div>

      <div
        ref={impactRef}
        className="meteor-impact absolute top-0 left-0 w-9 h-9 rounded-full"
        style={{ opacity: 0 }}
      />
    </div>
  );
}

export default function AboutSection({
  aboutImageUrl,
  aboutText,
  cvUrl,
}: AboutSectionProps) {
  const [isPhotoCentered, setIsPhotoCentered] = useState(false);
  const [meteors, setMeteors] = useState<MeteorInstance[]>([]);

  const photoWrapRef = useRef<HTMLDivElement>(null);
  const descWrapRef = useRef<HTMLDivElement>(null);
  const prevPhotoRectRef = useRef<DOMRect | null>(null);
  const prevDescRectRef = useRef<DOMRect | null>(null);
  const hasToggledPhotoRef = useRef(false);
  const meteorIdRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const captureRects = () => {
    prevPhotoRectRef.current = photoWrapRef.current?.getBoundingClientRect() ?? null;
    prevDescRectRef.current = descWrapRef.current?.getBoundingClientRect() ?? null;
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsPhotoCentered(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPhotoCentered((prev) => {
          if (!prev) return prev;
          hasToggledPhotoRef.current = true;
          captureRects();
          playPhotoShift(false);
          return false;
        });
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((t) => clearTimeout(t));
    };
  }, []);

  useLayoutEffect(() => {
    if (!hasToggledPhotoRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      prevPhotoRectRef.current = null;
      prevDescRectRef.current = null;
      return;
    }

    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";

    const runFlip = (el: HTMLElement | null, prevRect: DOMRect | null) => {
      if (!el || !prevRect) return;
      const nextRect = el.getBoundingClientRect();
      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0px, 0px)" },
          ],
          { duration: 620, easing, fill: "both" }
        );
      }
    };

    runFlip(photoWrapRef.current, prevPhotoRectRef.current);
    runFlip(descWrapRef.current, prevDescRectRef.current);

    prevPhotoRectRef.current = null;
    prevDescRectRef.current = null;
  }, [isPhotoCentered]);

  const handlePhotoClick = () => {
    if (window.innerWidth < 768) return;
    hasToggledPhotoRef.current = true;
    captureRects();
    const nextCentered = !isPhotoCentered;
    playPhotoShift(nextCentered);
    setIsPhotoCentered(nextCentered);
  };

  const handleDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    playMeteorLaunch();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const id = meteorIdRef.current + 1;
    meteorIdRef.current = id;

    const newMeteor: MeteorInstance = {
      id,
      startX: rect.left + rect.width / 2,
      startY: rect.top + rect.height / 2,
      endX: window.innerWidth - 48,
      endY: 22,
    };

    setMeteors((prev) => [...prev, newMeteor]);

    const timer = setTimeout(() => {
      setMeteors((prev) => prev.filter((m) => m.id !== id));
    }, 1200);
    timersRef.current.push(timer);
  };

  const downloadHref = cvUrl.startsWith("/api/files/")
    ? `${cvUrl}${cvUrl.includes("?") ? "&" : "?"}download=1`
    : cvUrl;

  return (
    <>
      {meteors.map((meteor) => (
        <MeteorOverlay key={meteor.id} meteor={meteor} />
      ))}

      <section id="about" className="py-24 bg-[#0a0a0a] overflow-hidden">
        <div className="container mx-auto px-6 max-w-6xl">
          <div
            className={`flex items-center justify-center ${
              isPhotoCentered
                ? "flex-col gap-10"
                : "flex-col md:flex-row gap-12 lg:gap-20"
            }`}
          >
            {/* Interactive Profile Photo */}
            <div ref={photoWrapRef} className="flex flex-col items-center flex-shrink-0">
              <button
                type="button"
                onClick={handlePhotoClick}
                aria-expanded={isPhotoCentered}
                aria-label="Klik foto untuk memperbesar ke tengah dan geser deskripsi ke bawah di desktop"
                className={`relative w-64 h-64 md:w-80 md:h-80 flex-shrink-0 rounded-full focus:outline-none md:cursor-pointer transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isPhotoCentered ? "md:scale-110" : "md:hover:scale-[1.03]"
                }`}
              >
                <div
                  className={`absolute inset-0 bg-[#CFB53B] rounded-full blur-[50px] transition-opacity duration-700 animate-pulse ${
                    isPhotoCentered ? "opacity-35" : "opacity-20"
                  }`}
                />
                <div className="about-photo-ring relative w-full h-full rounded-full overflow-hidden border-2 border-[#CFB53B]/50 p-2">
                  <div className="w-full h-full rounded-full overflow-hidden relative">
                    <Image
                      src={aboutImageUrl}
                      alt="Taufik Hidayat NST"
                      fill
                      sizes="(max-width: 768px) 256px, 320px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </button>

              {isPhotoCentered && (
                <p className="hidden md:block mt-6 text-[11px] tracking-widest uppercase text-[#CFB53B]/80 animate-fade-in-up">
                  Klik foto lagi atau tekan Esc untuk kembali
                </p>
              )}
            </div>

            {/* Description (Always visible — shifts smoothly underneath on desktop when photo is centered) */}
            <div
              ref={descWrapRef}
              className={
                isPhotoCentered
                  ? "w-full max-w-2xl text-center"
                  : "w-full text-center md:text-left"
              }
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-6">
                About <span className="text-[#CFB53B]">Me</span>
              </h2>
              {aboutText ? (
                <p className="text-gray-400 leading-relaxed mb-6 text-lg whitespace-pre-line font-light">
                  {aboutText}
                </p>
              ) : (
                <p className="text-gray-400 leading-relaxed mb-6 text-lg font-light">
                  Halo! Saya <strong className="text-white">Taufik Hidayat NST</strong>, mahasiswa semester 6 di Institut Teknologi Sumatera (ITERA).
                  Saya memiliki passion yang mendalam dalam menciptakan antarmuka web yang intuitif dan responsif.
                </p>
              )}

              <div className="mt-10">
                <a
                  href={downloadHref}
                  target={cvUrl.startsWith("http") ? "_blank" : undefined}
                  rel={cvUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                  onClick={handleDownloadClick}
                  className="inline-flex items-center gap-2 bg-white text-black font-bold px-8 py-3 rounded-full hover:bg-[#FFF44F] transition transform hover:scale-105 cursor-pointer"
                  download
                >
                  <span>Download CV</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
