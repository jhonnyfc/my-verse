"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { getRandomVerse, type VerseEntry } from "@/services/verseService";
import { type SupportedLanguage } from "@/config/languages";

interface UseVerseScrollOptions {
  lang: SupportedLanguage;
  enabled?: boolean;
}

interface ScrollSessionState {
  lang: SupportedLanguage;
  verses: VerseEntry[];
  activeIndex: number;
  hasError: boolean;
}

const PREFETCH_AHEAD = 2;

export function useVerseScroll({ lang, enabled = true }: UseVerseScrollOptions) {
  const [session, setSession] = useState<ScrollSessionState>({
    lang,
    verses: [],
    activeIndex: 0,
    hasError: false,
  });
  const [retryToken, setRetryToken] = useState(0);

  const seenIdsRef = useRef<string[]>([]);

  // Derive current session values so language switches reset cleanly
  const isSameLang = session.lang === lang;
  const verses = isSameLang ? session.verses : [];
  const activeIndex = isSameLang ? session.activeIndex : 0;
  const hasError = isSameLang ? session.hasError : false;
  const isLoadingInitial = enabled && !hasError && verses.length === 0;
  // Show trailing loader if user reached the last buffered verse and no error occurred
  const isLoadingMore =
    enabled && !hasError && verses.length > 0 && activeIndex >= verses.length - 1;

  // Reset seen-IDs when language changes
  useEffect(() => {
    seenIdsRef.current = [];
  }, [lang]);

  // Fetch initial verse and prefetch ahead whenever buffer runs low
  useEffect(() => {
    if (!enabled || hasError) return;

    const remainingAhead = verses.length - 1 - activeIndex;
    if (verses.length > 0 && remainingAhead >= PREFETCH_AHEAD) return;

    let cancelled = false;

    getRandomVerse(lang, seenIdsRef.current)
      .then((entry) => {
        if (cancelled) return;

        if (!entry) {
          setSession((prev) => ({
            lang,
            verses: prev.lang === lang ? prev.verses : [],
            activeIndex: prev.lang === lang ? prev.activeIndex : 0,
            hasError: true,
          }));
          return;
        }

        if (!seenIdsRef.current.includes(entry.id)) {
          seenIdsRef.current = [...seenIdsRef.current, entry.id];
        }

        setSession((prev) => ({
          lang,
          verses: prev.lang === lang ? [...prev.verses, entry] : [entry],
          activeIndex: prev.lang === lang ? prev.activeIndex : 0,
          hasError: false,
        }));
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Failed to fetch verse for scroll feed:", error);
        setSession((prev) => ({
          lang,
          verses: prev.lang === lang ? prev.verses : [],
          activeIndex: prev.lang === lang ? prev.activeIndex : 0,
          hasError: true,
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, lang, verses.length, activeIndex, hasError, retryToken]);

  const setActiveIndex = useCallback(
    (index: number) => {
      setSession((prev) =>
        prev.lang === lang ? { ...prev, activeIndex: index } : prev,
      );
    },
    [lang],
  );

  const retry = useCallback(() => {
    setSession((prev) => ({
      lang,
      verses: prev.lang === lang ? prev.verses : [],
      activeIndex: prev.lang === lang ? prev.activeIndex : 0,
      hasError: false,
    }));
    setRetryToken((t) => t + 1);
  }, [lang]);

  return {
    verses,
    activeIndex,
    setActiveIndex,
    isLoadingInitial,
    isLoadingMore,
    hasError,
    retry,
  };
}
