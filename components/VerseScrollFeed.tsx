"use client";

import { useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  RotateCw,
} from "lucide-react";
import { VerseCard } from "@/components/VerseCard";
import { ShareButton } from "@/components/ShareButton";
import { Button } from "@/components/ui/button";
import { useVerseScroll } from "@/hooks/useVerseScroll";
import { LANGUAGES, type SupportedLanguage } from "@/config/languages";

interface VerseScrollFeedProps {
  initialLang: SupportedLanguage;
  hasExplicitLang?: boolean;
}

function VerseSlideSkeleton() {
  return (
    <div className="max-w-2xl w-full mx-auto rounded-3xl border border-white/10 bg-black/40 p-8 md:p-12 backdrop-blur-xl shadow-2xl">
      <div className="flex flex-col items-center space-y-8 animate-pulse">
        <div className="w-full space-y-3 flex flex-col items-center">
          <div className="h-6 w-11/12 rounded-full bg-white/10" />
          <div className="h-6 w-4/5 rounded-full bg-white/10" />
          <div className="h-6 w-2/3 rounded-full bg-white/10" />
        </div>
        <div className="flex flex-col items-center space-y-3">
          <div className="h-px w-12 bg-white/15 mb-2" />
          <div className="h-4 w-32 rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function readStoredLanguage(): SupportedLanguage | null {
  const saved = localStorage.getItem("system_lang") as SupportedLanguage | null;
  if (saved && Object.keys(LANGUAGES).includes(saved)) {
    return saved;
  }
  return null;
}

export function VerseScrollFeed({
  initialLang,
  hasExplicitLang = false,
}: VerseScrollFeedProps) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const storedLang = useSyncExternalStore(
    subscribeToStorage,
    readStoredLanguage,
    () => null,
  );

  const lang = hasExplicitLang ? initialLang : (storedLang ?? initialLang);
  const ready = hasExplicitLang || isHydrated;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Map<number, HTMLElement>>(new Map());

  const {
    verses,
    activeIndex,
    setActiveIndex,
    isLoadingInitial,
    isLoadingMore,
    hasError,
    retry,
  } = useVerseScroll({ lang, enabled: ready });

  const langConfig = LANGUAGES[lang];

  const setSlideRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      if (el) {
        slideRefs.current.set(index, el);
      } else {
        slideRefs.current.delete(index);
      }
    },
    [],
  );

  const scrollToIndex = useCallback((targetIndex: number) => {
    const targetEl = slideRefs.current.get(targetIndex);
    if (!targetEl) return;
    targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Track whichever slide is currently centered in the viewport
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number(entry.target.getAttribute("data-slide-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { root, threshold: 0.6 },
    );

    slideRefs.current.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [verses.length, isLoadingMore, hasError, setActiveIndex]);

  // Desktop keyboard navigation (ArrowUp / ArrowDown / PageUp / PageDown / Space)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const maxIndex =
        isLoadingMore || hasError ? verses.length : Math.max(0, verses.length - 1);

      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        if (tag === "BUTTON" || tag === "A") {
          if (e.key === " ") return;
        }
        e.preventDefault();
        scrollToIndex(Math.min(maxIndex, activeIndex + 1));
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        scrollToIndex(Math.max(0, activeIndex - 1));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, verses.length, isLoadingMore, hasError, scrollToIndex]);

  const showTrailingSlide = !isLoadingInitial && (isLoadingMore || hasError);
  const canGoNext =
    activeIndex < verses.length - 1 || showTrailingSlide;

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      {/* Minimal Fixed Top Header */}
      <header className="fixed top-0 inset-x-0 z-30 pointer-events-none bg-gradient-to-b from-black/70 via-black/30 to-transparent">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link
            href="/"
            className="pointer-events-auto group flex items-center text-sm font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
            {langConfig.labels.backToHome}
          </Link>

          {verses.length > 0 && (
            <span
              aria-live="polite"
              className="pointer-events-auto text-xs font-medium tabular-nums tracking-widest text-neutral-400 bg-white/5 border border-white/10 rounded-full px-3 py-1 backdrop-blur-md"
            >
              {activeIndex + 1}
            </span>
          )}
        </div>
      </header>

      {/* Desktop Floating Up/Down Controls */}
      {verses.length > 0 && (
        <div className="hidden md:flex fixed right-8 top-1/2 -translate-y-1/2 z-30 flex-col gap-3">
          <button
            type="button"
            onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            aria-label="Previous verse"
            className="w-10 h-10 rounded-full border border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-center text-neutral-300 hover:bg-white/10 hover:text-white transition-all disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={!canGoNext}
            aria-label="Next verse"
            className="w-10 h-10 rounded-full border border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-center text-neutral-300 hover:bg-white/10 hover:text-white transition-all disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Full-Viewport Snap Scroll Container */}
      <div
        ref={containerRef}
        className="relative z-10 h-dvh w-full overflow-y-auto snap-y snap-mandatory overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {isLoadingInitial ? (
          <section className="h-dvh w-full snap-start snap-always flex items-center justify-center px-5 pt-16 pb-14 sm:px-12">
            <VerseSlideSkeleton />
          </section>
        ) : hasError && verses.length === 0 ? (
          <section className="h-dvh w-full snap-start snap-always flex flex-col items-center justify-center px-5 pt-16 pb-14 sm:px-12 text-center space-y-6">
            <p className="text-neutral-300 text-base">
              {langConfig.labels.loadError}
            </p>
            <Button onClick={retry} variant="secondary" size="default">
              <RotateCw className="w-4 h-4 mr-2" />
              {langConfig.labels.retry}
            </Button>
          </section>
        ) : (
          <>
            {verses.map((entry, index) => {
              const externalLink = `https://www.bible.com/bible/${langConfig.youVersionId}/${entry.verse.bookId}.${entry.verse.chapter}.${entry.verse.verse}`;

              return (
                <section
                  key={`${entry.id}-${index}`}
                  ref={setSlideRef(index)}
                  data-slide-index={index}
                  className="relative h-dvh w-full snap-start snap-always flex flex-col items-center justify-center px-5 pt-16 pb-16 sm:px-12"
                >
                  <div className="w-full max-w-2xl flex flex-col items-center gap-6">
                    <VerseCard
                      verse={entry.verse}
                      className="max-h-[65dvh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    />

                    <div className="w-full flex items-center justify-between px-2">
                      <ShareButton
                        url={`/verse/${entry.id}?lang=${lang}`}
                        title="YourVerse"
                        text={`"${entry.verse.text.substring(0, 60)}..." — ${entry.verse.book} ${entry.verse.chapter}:${entry.verse.verse}`}
                      />

                      <a
                        href={externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center text-sm font-medium text-neutral-400 hover:text-white transition-colors"
                      >
                        {langConfig.labels.readFullChapter}
                        <ExternalLink className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </a>
                    </div>
                  </div>

                  {/* Subtle first-slide hint that fades once the user scrolls */}
                  {index === 0 && (
                    <div
                      className={`absolute bottom-5 inset-x-0 flex flex-col items-center gap-1 text-xs tracking-wide text-neutral-500 pointer-events-none transition-opacity duration-500 ${
                        activeIndex === 0 ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <span className="md:hidden">
                        {langConfig.labels.scrollHintMobile}
                      </span>
                      <span className="hidden md:inline">
                        {langConfig.labels.scrollHintDesktop}
                      </span>
                      <ChevronDown className="w-4 h-4 animate-bounce" />
                    </div>
                  )}
                </section>
              );
            })}

            {showTrailingSlide && (
              <section
                ref={setSlideRef(verses.length)}
                data-slide-index={verses.length}
                className="h-dvh w-full snap-start snap-always flex flex-col items-center justify-center px-5 pt-16 pb-14 sm:px-12"
              >
                {hasError ? (
                  <div className="text-center space-y-6">
                    <p className="text-neutral-300 text-base">
                      {langConfig.labels.loadError}
                    </p>
                    <Button onClick={retry} variant="secondary" size="default">
                      <RotateCw className="w-4 h-4 mr-2" />
                      {langConfig.labels.retry}
                    </Button>
                  </div>
                ) : (
                  <VerseSlideSkeleton />
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
