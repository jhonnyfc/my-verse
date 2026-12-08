"use client";

import { useState, useEffect } from "react";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { Button } from "@/components/ui/button";
import { getRandomVerseId } from "@/services/verseService";
import { useRouter } from "next/navigation";
import { BookOpen, Loader2, ChevronsDown } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { AboutPopover } from "@/components/AboutPopover";
import {
  LANGUAGES,
  SupportedLanguage,
  DEFAULT_LANGUAGE,
} from "@/config/languages";
import { Analytics } from "@vercel/analytics/next";

export default function Home() {
  const router = useRouter();
  const [navigatingTo, setNavigatingTo] = useState<"daily" | "scroll" | null>(
    null,
  );
  const [lang, setLang] = useState<SupportedLanguage>(DEFAULT_LANGUAGE);

  // Load saved system language from localStorage on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("system_lang") as SupportedLanguage;
    if (savedLang && Object.keys(LANGUAGES).includes(savedLang)) {
      setLang(savedLang);
    }
  }, []);

  // Update system language when selected
  function handleLangChange(newLang: SupportedLanguage) {
    setLang(newLang);
    localStorage.setItem("system_lang", newLang);
  }

  async function handleDiscover() {
    setNavigatingTo("daily");

    const today = new Date().toDateString();
    const storageDateKey = `daily_verse_date`;
    const storageIdKey = `daily_verse_id`;

    const savedDate = localStorage.getItem(storageDateKey);
    const savedId = localStorage.getItem(storageIdKey);

    // If we already generated a verse today, load it immediately with the selected language
    if (savedDate === today && savedId) {
      router.push(`/verse/${savedId}?lang=${lang}`);
      return;
    }

    try {
      // Otherwise, generate a new language-agnostic ID from the server action
      const newId = await getRandomVerseId();

      // Save it in local storage so it persists for the rest of the day globally
      localStorage.setItem(storageDateKey, today);
      localStorage.setItem(storageIdKey, newId);

      router.push(`/verse/${newId}?lang=${lang}`);
    } catch (e) {
      console.error(e);
      setNavigatingTo(null);
    }
  }

  function handleScroll() {
    setNavigatingTo("scroll");
    router.push(`/scroll?lang=${lang}`);
  }

  const currentLangConfig = LANGUAGES[lang];

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-6 sm:p-24 overflow-hidden">
      <AnimatedBackground />
      <Analytics />

      {/* Header with Language Selector */}

      <div className="z-10 w-full max-w-3xl flex flex-col items-center text-center space-y-12">
        <LanguageSelector value={lang} onChange={handleLangChange} />
        <div
          className="flex flex-col items-center space-y-4 animate-fade-in-up"
          style={{ animationDuration: "1s", animationFillMode: "both" }}
        >
          <div className="p-3 bg-white/5 rounded-2xl backdrop-blur-md mb-2 shadow-xl ring-1 ring-white/10">
            <BookOpen className="w-8 h-8 text-neutral-300" strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-neutral-200 to-neutral-500 pb-2">
            Verse
          </h1>
        </div>

        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto animate-fade-in-up"
          style={{
            animationDelay: "0.2s",
            animationDuration: "1s",
            animationFillMode: "both",
          }}
        >
          <Button
            onClick={handleDiscover}
            disabled={navigatingTo !== null}
            size="lg"
            className="w-full sm:w-auto shadow-2xl shadow-white/10"
          >
            {navigatingTo === "daily" ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              currentLangConfig.labels.discoverVerse
            )}
          </Button>
          <Button
            onClick={handleScroll}
            disabled={navigatingTo !== null}
            variant="secondary"
            size="lg"
            className="w-full sm:w-auto border border-white/10 bg-white/5 hover:bg-white/10 text-neutral-100 backdrop-blur-md"
          >
            {navigatingTo === "scroll" ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ChevronsDown className="w-4 h-4 mr-2 text-neutral-300" />
                {currentLangConfig.labels.scrollButton}
              </>
            )}
          </Button>
        </div>
      </div>

      <AboutPopover lang={lang} />
    </main>
  );
}
