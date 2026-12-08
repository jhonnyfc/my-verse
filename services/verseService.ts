"use server";

import { getRandomElement, getRandomInt } from "@/lib/random";
import { encodeBase64Url, decodeBase64Url } from "@/lib/base64";
import {
  LANGUAGES,
  SupportedLanguage,
  DEFAULT_LANGUAGE,
} from "@/config/languages";

export type Verse = {
  language: string;
  bookId: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

export type VerseEntry = {
  id: string;
  verse: Verse;
};

interface ChapterVerseItem {
  type: string;
  number: number;
  content: unknown;
}

interface ChapterApiResponse {
  book: { name: string };
  chapter: { content: ChapterVerseItem[] };
}

function extractVerseText(content: unknown): string {
  if (!Array.isArray(content)) {
    return typeof content === "string" ? content : "";
  }
  return content
    .map((part: unknown) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part) {
        return String((part as { text?: unknown }).text ?? "");
      }
      return "";
    })
    .join("");
}

// A curated list of books and their total chapter counts for the randomizer
const BOOKS = [
  { id: "GEN", name: "Genesis", chapters: 50 },
  { id: "PSA", name: "Psalms", chapters: 150 },
  { id: "PRO", name: "Proverbs", chapters: 31 },
  { id: "ISA", name: "Isaiah", chapters: 66 },
  { id: "MAT", name: "Matthew", chapters: 28 },
  { id: "JHN", name: "John", chapters: 21 },
  { id: "ROM", name: "Romans", chapters: 16 },
  { id: "EPH", name: "Ephesians", chapters: 6 },
  { id: "PHP", name: "Philippians", chapters: 4 },
  { id: "JAS", name: "James", chapters: 5 },
];

export async function getRandomVerseId(): Promise<string> {
  // Use BSB (English) just to get the chapter structure and pick a random verse number
  const translation = "BSB";

  // Pick a random book
  const randomBook = getRandomElement(BOOKS);

  // Pick a random chapter (1 to max chapters inclusive)
  const randomChapter = getRandomInt(1, randomBook.chapters + 1);

  try {
    // Fetch the chapter from the API to know how many verses it has
    const response = await fetch(
      `https://bible.helloao.org/api/${translation}/${randomBook.id}/${randomChapter}.json`,
      { cache: "no-store" }, // Ensure we always get fresh data
    );

    if (!response.ok) {
      throw new Error("Failed to fetch chapter");
    }

    const data = await response.json();

    // Filter out headings, only get verses
    const verses: { number: number }[] = data.chapter.content.filter(
      (item: any) => item.type === "verse",
    );

    if (verses.length === 0) {
      throw new Error("No verses found in this chapter");
    }

    // Pick a random verse from the chapter
    const randomVerse = getRandomElement(verses);

    // Format the ID without the language. e.g., "JHN-3-16"
    const rawId = `${randomBook.id}-${randomChapter}-${randomVerse.number}`;
    return encodeBase64Url(rawId);
  } catch (error) {
    console.error("Error generating random verse ID:", error);
    // Fallback ID if the API fails
    const fallbackId = `JHN-3-16`;
    return encodeBase64Url(fallbackId);
  }
}

async function fetchChapter(
  translation: string,
  bookId: string,
  chapter: number | string,
  cache: RequestCache = "force-cache",
): Promise<ChapterApiResponse | null> {
  const response = await fetch(
    `https://bible.helloao.org/api/${translation}/${bookId}/${chapter}.json`,
    { cache },
  );
  if (!response.ok) return null;
  return response.json();
}

export async function getRandomVerse(
  lang: SupportedLanguage = DEFAULT_LANGUAGE,
  excludeIds: string[] = [],
): Promise<VerseEntry | null> {
  const config = LANGUAGES[lang] || LANGUAGES[DEFAULT_LANGUAGE];
  const translation = config.helloAoTranslationId;
  const excludeSet = new Set(excludeIds);

  // Retry a few times in case a chapter fetch fails or every verse in it was already seen
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const randomBook = getRandomElement(BOOKS);
      const randomChapter = getRandomInt(1, randomBook.chapters + 1);
      const data = await fetchChapter(
        translation,
        randomBook.id,
        randomChapter,
      );

      if (!data) continue;

      const verses = data.chapter.content.filter(
        (item) => item.type === "verse",
      );
      if (verses.length === 0) continue;

      const unseenVerses = verses.filter(
        (v) =>
          !excludeSet.has(
            encodeBase64Url(`${randomBook.id}-${randomChapter}-${v.number}`),
          ),
      );
      const pool = unseenVerses.length > 0 ? unseenVerses : verses;
      const randomVerse = getRandomElement(pool);
      const text = extractVerseText(randomVerse.content);

      if (!text.trim()) continue;

      const id = encodeBase64Url(
        `${randomBook.id}-${randomChapter}-${randomVerse.number}`,
      );

      return {
        id,
        verse: {
          language: lang,
          bookId: randomBook.id,
          book: data.book.name,
          chapter: randomChapter,
          verse: randomVerse.number,
          text,
        },
      };
    } catch (error) {
      console.error("Error fetching random verse:", error);
    }
  }

  // Final fallback if the API fails repeatedly
  const fallbackId = encodeBase64Url("JHN-3-16");
  const fallbackVerse = await getVerseFromId(fallbackId, lang);
  if (!fallbackVerse) return null;
  return { id: fallbackId, verse: fallbackVerse };
}

export async function getVerseFromId(
  id: string,
  lang: SupportedLanguage = DEFAULT_LANGUAGE,
): Promise<Verse | null> {
  try {
    let rawId = id;
    // If it doesn't look like a raw ID (e.g., JHN-3-16), assume it's base64url encoded
    try {
      rawId = decodeBase64Url(id);
    } catch (e) {
      console.error("Failed to decode base64url ID", e);
    }

    const [bookId, chapter, verseNumber] = rawId.split("-");

    if (!bookId || !chapter || !verseNumber) {
      return null;
    }

    const config = LANGUAGES[lang] || LANGUAGES[DEFAULT_LANGUAGE];
    const translation = config.helloAoTranslationId;

    // Fetch the specific chapter
    const data = await fetchChapter(
      translation,
      bookId,
      chapter,
      "force-cache",
    );
    if (!data) return null;

    const verses = data.chapter.content.filter((item) => item.type === "verse");
    const targetVerse =
      verses.find((item) => item.number === parseInt(verseNumber, 10)) ??
      verses[0];

    if (!targetVerse) return null;

    return {
      language: lang,
      bookId,
      book: data.book.name,
      chapter: parseInt(chapter, 10),
      verse: targetVerse.number,
      text: extractVerseText(targetVerse.content),
    };
  } catch (error) {
    console.error("Error fetching verse:", error);
    return null;
  }
}
