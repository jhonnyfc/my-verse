"use client";

import { useState, useEffect } from "react";
import { Info, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CREATOR_CONFIG,
  LANGUAGES,
  type SupportedLanguage,
} from "@/config/languages";

interface AboutPopoverProps {
  lang: SupportedLanguage;
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function AboutPopover({ lang }: AboutPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { aboutLabel, aboutMessage } = LANGUAGES[lang].labels;

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-30 animate-fade-in-up">
      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-label={aboutLabel}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute bottom-full right-0 mb-2.5 w-64 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl z-30 text-left"
            >
              <p className="text-xs leading-relaxed text-neutral-300">
                {aboutMessage}
              </p>

              <div className="h-px bg-white/10 my-3" />

              <a
                href={CREATOR_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between px-2.5 py-2 -mx-1 rounded-xl text-xs font-medium text-neutral-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-2">
                  <InstagramIcon className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
                  <span>{CREATOR_CONFIG.instagramHandle}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={aboutLabel}
        className="relative z-30 flex items-center gap-1.5 bg-black/40 hover:bg-black/60 transition-colors backdrop-blur-md border border-white/10 rounded-full h-9 px-3 sm:px-3.5 shadow-lg text-xs font-medium text-neutral-300 hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-white/20 cursor-pointer"
      >
        <Info className="w-3.5 h-3.5 text-neutral-400" />
        <span>{aboutLabel}</span>
      </button>
    </div>
  );
}
