"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ProjectList from "@/components/ProjectList";
import {
  playButtonClick,
  playFilterCollapse,
  playFilterExpand,
} from "@/lib/sound-effects";
import { findCanonicalTechStack, matchesTechStackFilter } from "@/lib/tech-stacks";
import type { Project } from "@/types/project";

interface InteractiveProjectsProps {
  projects: Project[];
  skillsArray: string[];
}

const DEFAULT_VISIBLE_SKILLS = 10;

export default function InteractiveProjects({
  projects,
  skillsArray,
}: InteractiveProjectsProps) {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [showAllSkills, setShowAllSkills] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const expandedCardRef = useRef<HTMLDivElement>(null);
  const prevCardRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const originChipRectRef = useRef<DOMRect | null>(null);
  const hasInteractedRef = useRef(false);

  const skillCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const skill of skillsArray) {
      const count = projects.filter((p) => matchesTechStackFilter(p.techStack, skill)).length;
      map.set(skill, count);
    }
    return map;
  }, [projects, skillsArray]);

  const visibleSkills = showAllSkills
    ? skillsArray
    : skillsArray.slice(0, DEFAULT_VISIBLE_SKILLS);
  const hiddenCount = Math.max(0, skillsArray.length - DEFAULT_VISIBLE_SKILLS);

  const captureCardPositions = useCallback(() => {
    const map = new Map<string, DOMRect>();
    const container = wrapperRef.current;
    if (!container) return map;

    const nodes = container.querySelectorAll<HTMLElement>("[data-project-card-id]");
    nodes.forEach((node) => {
      const id = node.dataset.projectCardId;
      if (id) {
        map.set(id, node.getBoundingClientRect());
      }
    });
    return map;
  }, []);

  const handleSelectSkill = (skill: string, chipEl: HTMLButtonElement) => {
    hasInteractedRef.current = true;
    prevCardRectsRef.current = captureCardPositions();
    originChipRectRef.current = chipEl.getBoundingClientRect();
    playFilterExpand();
    setSelectedSkill(skill);

    const sectionEl = document.getElementById("projects");
    if (sectionEl) {
      const rect = sectionEl.getBoundingClientRect();
      if (rect.top < 60 || rect.top > window.innerHeight * 0.5) {
        const top = rect.top + window.scrollY - 24;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  const handleClearSkill = useCallback(() => {
    hasInteractedRef.current = true;
    prevCardRectsRef.current = captureCardPositions();
    originChipRectRef.current = null;
    playFilterCollapse();
    setSelectedSkill(null);
  }, [captureCardPositions]);

  useEffect(() => {
    if (!selectedSkill) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClearSkill();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedSkill, handleClearSkill]);

  useLayoutEffect(() => {
    if (!hasInteractedRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      prevCardRectsRef.current.clear();
      originChipRectRef.current = null;
      return;
    }

    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";

    if (selectedSkill && expandedCardRef.current) {
      const cardEl = expandedCardRef.current;
      const cardRect = cardEl.getBoundingClientRect();
      const chipRect = originChipRectRef.current;

      if (chipRect && cardRect.width > 0 && cardRect.height > 0) {
        const dx = chipRect.left - cardRect.left;
        const dy = chipRect.top - cardRect.top;
        const sx = Math.max(0.25, chipRect.width / cardRect.width);
        const sy = Math.max(0.15, chipRect.height / cardRect.height);

        cardEl.animate(
          [
            {
              transformOrigin: "top left",
              transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
              opacity: 0.7,
            },
            {
              transformOrigin: "top left",
              transform: "translate(0px, 0px) scale(1, 1)",
              opacity: 1,
            },
          ],
          { duration: 460, easing, fill: "both" }
        );
      } else {
        cardEl.animate(
          [
            { opacity: 0, transform: "scale(0.96)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: 380, easing, fill: "both" }
        );
      }
    }

    if (!selectedSkill && filterBarRef.current) {
      filterBarRef.current.animate(
        [
          { opacity: 0, transform: "translateY(-8px)" },
          { opacity: 1, transform: "translateY(0px)" },
        ],
        { duration: 320, easing, fill: "both" }
      );
    }

    const container = wrapperRef.current;
    if (container) {
      const prevRects = prevCardRectsRef.current;
      const cards = container.querySelectorAll<HTMLElement>("[data-project-card-id]");
      let newCardIndex = 0;

      cards.forEach((card) => {
        const id = card.dataset.projectCardId;
        if (!id) return;

        const prevRect = prevRects.get(id);
        const nextRect = card.getBoundingClientRect();

        if (prevRect) {
          const dx = prevRect.left - nextRect.left;
          const dy = prevRect.top - nextRect.top;
          const sx = nextRect.width > 0 ? prevRect.width / nextRect.width : 1;
          const sy = nextRect.height > 0 ? prevRect.height / nextRect.height : 1;

          if (
            Math.abs(dx) > 1 ||
            Math.abs(dy) > 1 ||
            Math.abs(sx - 1) > 0.01 ||
            Math.abs(sy - 1) > 0.01
          ) {
            card.animate(
              [
                {
                  transformOrigin: "top left",
                  transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
                },
                {
                  transformOrigin: "top left",
                  transform: "translate(0px, 0px) scale(1, 1)",
                },
              ],
              { duration: 520, easing, fill: "both" }
            );
          }
        } else {
          const delay = Math.min(newCardIndex * 55, 220);
          newCardIndex += 1;
          card.animate(
            [
              { opacity: 0, transform: "translateY(22px) scale(0.96)" },
              { opacity: 1, transform: "translateY(0px) scale(1)" },
            ],
            { duration: 420, delay, easing, fill: "both" }
          );
        }
      });
    }

    prevCardRectsRef.current.clear();
    originChipRectRef.current = null;
  }, [selectedSkill]);

  const activeCategory = selectedSkill
    ? findCanonicalTechStack(selectedSkill)?.category
    : null;
  const activeCount = selectedSkill ? (skillCounts.get(selectedSkill) ?? 0) : 0;

  return (
    <div ref={wrapperRef}>
      {selectedSkill ? (
        /* Expanded Spotlight Filter Card — other filters hidden */
        <div ref={expandedCardRef} className="spotlight-filter-card p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-[#CFB53B] text-black text-xs uppercase tracking-widest font-black px-4 py-2 rounded-lg shadow-lg">
                {selectedSkill}
              </span>
              {activeCategory && (
                <span className="text-[11px] uppercase tracking-wider text-gray-300 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                  {activeCategory}
                </span>
              )}
              <span className="text-sm text-gray-400">
                {activeCount} Proyek ditemukan
              </span>
            </div>

            <button
              type="button"
              onClick={handleClearSkill}
              aria-label="Tutup filter dan tampilkan semua filter"
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 hover:border-[#CFB53B] text-xs font-bold uppercase tracking-wider text-gray-200 hover:text-white transition cursor-pointer whitespace-nowrap"
            >
              <span>&larr; Semua Filter</span>
              <span aria-hidden="true" className="text-base leading-none text-[#CFB53B]">
                &times;
              </span>
            </button>
          </div>

          <ProjectList projects={projects} filterSkill={selectedSkill} embedded />
        </div>
      ) : (
        <>
          {/* Neat Centered Filter Bar */}
          {skillsArray.length > 0 && (
            <div ref={filterBarRef} className="filter-bar-card p-5 md:p-6 mb-12">
              <div className="flex flex-wrap justify-center items-center gap-3">
                {visibleSkills.map((skill) => {
                  const count = skillCounts.get(skill) ?? 0;
                  return (
                    <button
                      type="button"
                      key={skill}
                      aria-pressed={false}
                      onClick={(e) => handleSelectSkill(skill, e.currentTarget)}
                      className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-wider font-bold px-4 py-2 rounded-lg bg-[#151515] border border-white/10 text-gray-300 hover:border-[#CFB53B] hover:text-white hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{skill}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 min-w-[20px] text-center rounded bg-white/5 text-gray-400 group-hover:bg-[#CFB53B]/20 group-hover:text-[#FFF44F] transition-colors">
                        {count}
                      </span>
                    </button>
                  );
                })}

                {hiddenCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playButtonClick();
                      setShowAllSkills((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-bold px-4 py-2 rounded-lg bg-transparent border border-dashed border-[#CFB53B]/50 text-[#CFB53B] hover:bg-[#CFB53B]/10 hover:border-[#CFB53B] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {showAllSkills ? "Lebih Sedikit" : `+${hiddenCount} Lainnya`}
                  </button>
                )}
              </div>
            </div>
          )}

          <ProjectList projects={projects} />
        </>
      )}
    </div>
  );
}
