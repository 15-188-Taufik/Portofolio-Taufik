"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  TECH_STACK_CATEGORIES,
  findCanonicalTechStack,
  normalizeTechStack,
  normalizeTechStackList,
  searchTechStacks,
} from "@/lib/tech-stacks";

interface TechStackPickerProps {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxItems?: number;
  allowCustom?: boolean;
}

const CATEGORY_TABS = ["Semua", ...TECH_STACK_CATEGORIES] as const;

export default function TechStackPicker({
  id,
  value,
  onChange,
  placeholder = "Ketik untuk mencari tech stack (misal: React, FastAPI, PostgreSQL)...",
  maxItems = 30,
  allowCustom = true,
}: TechStackPickerProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    return searchTechStacks(query, value, activeCategory);
  }, [query, value, activeCategory]);

  const trimmedQuery = query.trim();
  const canonicalMatch = trimmedQuery ? findCanonicalTechStack(trimmedQuery) : null;
  const alreadySelected = trimmedQuery
    ? value.some(
        (item) =>
          normalizeTechStack(item).toLowerCase() ===
          normalizeTechStack(trimmedQuery).toLowerCase()
      )
    : false;
  const canAddCustom =
    allowCustom &&
    trimmedQuery.length > 0 &&
    !canonicalMatch &&
    !alreadySelected &&
    value.length < maxItems;

  const hasUnnormalizedItems = useMemo(() => {
    return value.some((item) => normalizeTechStack(item) !== item);
  }, [value]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const addTech = (rawName: string) => {
    if (value.length >= maxItems) return;
    const normalized = normalizeTechStack(rawName);
    if (!normalized) return;

    const next = normalizeTechStackList([...value, normalized]);
    onChange(next);
    setQuery("");
    setHighlightedIndex(0);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const removeTech = (index: number) => {
    onChange(value.filter((_, idx) => idx !== index));
  };

  const handleNormalizeAll = () => {
    onChange(normalizeTechStackList(value));
  };

  const totalOptions = suggestions.length + (canAddCustom ? 1 : 0);
  const safeHighlight = totalOptions > 0 ? Math.min(highlightedIndex, totalOptions - 1) : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      if (totalOptions > 0) {
        setHighlightedIndex((prev) => (prev + 1) % totalOptions);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
      if (totalOptions > 0) {
        setHighlightedIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      if (suggestions.length > 0 && safeHighlight < suggestions.length) {
        addTech(suggestions[safeHighlight].name);
      } else if (canAddCustom && safeHighlight === suggestions.length) {
        addTech(trimmedQuery);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "Backspace" && !query && value.length > 0) {
      removeTech(value.length - 1);
    }
  };

  const listboxId = `${id}-listbox`;

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Selected Tags */}
      {value.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {value.map((tech, index) => {
            const canonical = normalizeTechStack(tech);
            const isLegacyVariant = canonical !== tech;
            return (
              <span
                key={`${tech}-${index}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                  isLegacyVariant
                    ? "bg-yellow-500/10 text-yellow-200 border-yellow-500/40"
                    : "bg-[#CFB53B]/15 text-[#FFF44F] border-[#CFB53B]/40"
                }`}
                title={isLegacyVariant ? `Akan dinormalisasi ke "${canonical}"` : undefined}
              >
                <span>{tech}</span>
                <button
                  type="button"
                  onClick={() => removeTech(index)}
                  aria-label={`Hapus ${tech}`}
                  className="text-gray-400 hover:text-white leading-none cursor-pointer"
                >
                  &times;
                </button>
              </span>
            );
          })}

          {hasUnnormalizedItems && (
            <button
              type="button"
              onClick={handleNormalizeAll}
              className="text-[11px] px-2 py-1 rounded bg-[#FFF44F] text-black font-semibold hover:bg-[#CFB53B] transition cursor-pointer"
            >
              Normalisasi Semua
            </button>
          )}
        </div>
      )}

      {/* Search Combobox Input */}
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          disabled={value.length >= maxItems}
          placeholder={
            value.length >= maxItems
              ? `Maksimal ${maxItems} tech stack tercapai`
              : placeholder
          }
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim()) {
              setActiveCategory("Semua");
            }
            setHighlightedIndex(0);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full p-2.5 pr-9 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition disabled:opacity-50"
        />
        <button
          type="button"
          aria-label="Toggle daftar tech stack"
          onClick={() => {
            setIsOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
        >
          <svg
            className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Dropdown with Category Filter Tabs & Full Scrollable List */}
      {isOpen && (
        <div className="absolute z-30 mt-1 w-full bg-[#161616] border border-gray-700 rounded-lg shadow-2xl overflow-hidden">
          <div className="flex flex-wrap items-center gap-1.5 p-2 border-b border-gray-800 bg-[#121212]">
            {CATEGORY_TABS.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setActiveCategory(cat);
                    setHighlightedIndex(0);
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? "bg-[#CFB53B] text-black font-bold"
                      : "bg-white/5 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <span className="ml-auto text-[10px] text-gray-500 px-1">
              {suggestions.length} opsi
            </span>
          </div>

          <ul id={listboxId} role="listbox" className="max-h-72 overflow-y-auto py-1">
            {suggestions.length === 0 && !canAddCustom && (
              <li className="px-3 py-2 text-xs text-gray-400">
                {alreadySelected
                  ? `"${canonicalMatch?.name ?? trimmedQuery}" sudah dipilih.`
                  : "Tidak ada tech stack yang cocok di kategori ini."}
              </li>
            )}

            {suggestions.map((opt, idx) => {
              const isHighlighted = idx === safeHighlight;
              return (
                <li
                  key={opt.name}
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    addTech(opt.name);
                  }}
                  className={`px-3 py-2 flex items-center justify-between text-sm cursor-pointer transition ${
                    isHighlighted
                      ? "bg-[#CFB53B]/20 text-[#FFF44F]"
                      : "text-gray-200 hover:bg-white/5"
                  }`}
                >
                  <span className="font-medium">{opt.name}</span>
                  <span className="text-[11px] uppercase tracking-wider text-gray-400 bg-white/5 px-2 py-0.5 rounded">
                    {opt.category}
                  </span>
                </li>
              );
            })}

            {canAddCustom && (
              <li
                role="option"
                aria-selected={safeHighlight === suggestions.length}
                onMouseEnter={() => setHighlightedIndex(suggestions.length)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTech(trimmedQuery);
                }}
                className={`px-3 py-2 flex items-center justify-between text-sm cursor-pointer border-t border-gray-800 ${
                  safeHighlight === suggestions.length
                    ? "bg-[#CFB53B]/20 text-[#FFF44F]"
                    : "text-gray-300 hover:bg-white/5"
                }`}
              >
                <span>+ Tambah custom &quot;{trimmedQuery}&quot;</span>
                <span className="text-[11px] uppercase tracking-wider text-gray-500">Custom</span>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
