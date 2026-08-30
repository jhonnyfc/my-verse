export type SupportedLanguage = "en" | "es" | "pt" | "it" | "fr";

export interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  // The translation ID used by the Free Use Bible API (helloao.org)
  helloAoTranslationId: string;
  // The translation ID used by YouVersion (bible.com) for external links
  youVersionId: string;
  labels: {
    discoverVerse: string;
    readFullChapter: string;
  };
}

export const LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  en: {
    code: "en",
    name: "English",
    helloAoTranslationId: "eng_webc", // World English Bible (Catholic)
    youVersionId: "463", // NABRE (New American Bible, Revised Edition)
    labels: {
      discoverVerse: "Discover Today's Verse",
      readFullChapter: "Read full chapter",
    },
  },
  es: {
    code: "es",
    name: "Español",
    helloAoTranslationId: "spa_bes", // Biblia en Español Sencillo (Closest public domain)
    youVersionId: "68", // DHH94I (Dios Habla Hoy - Catholic Edition)
    labels: {
      discoverVerse: "Descubrir Versículo de Hoy",
      readFullChapter: "Leer capítulo completo",
    },
  },
  pt: {
    code: "pt",
    name: "Português",
    helloAoTranslationId: "por_blj", // Bíblia Livre (Closest public domain)
    youVersionId: "211", // NTLH (Catholic Edition)
    labels: {
      discoverVerse: "Descobrir Versículo de Hoje",
      readFullChapter: "Ler capítulo completo",
    },
  },
  it: {
    code: "it",
    name: "Italiano",
    helloAoTranslationId: "ita_dio", // Diodati (Closest public domain)
    youVersionId: "1195", // CEI (Conferenza Episcopale Italiana)
    labels: {
      discoverVerse: "Scopri il versetto di oggi",
      readFullChapter: "Leggi il capitolo completo",
    },
  },
  fr: {
    code: "fr",
    name: "Français",
    helloAoTranslationId: "fra_ncl", // Sainte Bible néo-Crampon Libre (Catholic)
    youVersionId: "2138", // AELF (Association Épiscopale Liturgique pour les pays Francophones)
    labels: {
      discoverVerse: "Découvrir le verset du jour",
      readFullChapter: "Lire le chapitre complet",
    },
  },
};

export const DEFAULT_LANGUAGE: SupportedLanguage = "en";
