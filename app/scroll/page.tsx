import { AnimatedBackground } from "@/components/AnimatedBackground";
import { VerseScrollFeed } from "@/components/VerseScrollFeed";
import {
  LANGUAGES,
  SupportedLanguage,
  DEFAULT_LANGUAGE,
} from "@/config/languages";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scroll Verses | YourVerse",
  description: "Calmly scroll through Bible verses.",
};

type Props = {
  searchParams: Promise<{ lang?: string }>;
};

export default async function ScrollPage({ searchParams }: Props) {
  const { lang } = await searchParams;

  const hasExplicitLang = Boolean(lang && Object.keys(LANGUAGES).includes(lang));
  const validLang = hasExplicitLang
    ? (lang as SupportedLanguage)
    : DEFAULT_LANGUAGE;

  return (
    <main className="relative min-h-dvh w-full overflow-hidden">
      <AnimatedBackground />
      <Analytics />
      <VerseScrollFeed
        initialLang={validLang}
        hasExplicitLang={hasExplicitLang}
      />
    </main>
  );
}
