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
    scrollButton: string;
    readFullChapter: string;
    backToHome: string;
    scrollHintMobile: string;
    scrollHintDesktop: string;
    loadError: string;
    retry: string;
    aboutLabel: string;
    aboutMessage: string;
  };
}

export const CREATOR_CONFIG = {
  instagramHandle: "@jhonny.fcp",
  instagramUrl: "https://www.instagram.com/jhonny.fcp/",
} as const;

export const LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  en: {
    code: "en",
    name: "English",
    helloAoTranslationId: "eng_webc", // World English Bible (Catholic)
    youVersionId: "463", // NABRE (New American Bible, Revised Edition)
    labels: {
      discoverVerse: "Discover Today's Verse",
      scrollButton: "Scroll Verses",
      readFullChapter: "Read full chapter",
      backToHome: "Back to Home",
      scrollHintMobile: "Swipe up for next verse",
      scrollHintDesktop: "Scroll or use ↑ ↓ keys",
      loadError: "Could not load another verse.",
      retry: "Try again",
      aboutLabel: "About",
      aboutMessage: "A quiet space for daily Scripture. Made with care.",
    },
  },
  es: {
    code: "es",
    name: "Español",
    helloAoTranslationId: "spa_bes", // Biblia en Español Sencillo (Closest public domain)
    youVersionId: "442", // DHHED (Dios Habla Hoy Con Deuterocanónicos Versión Española)
    labels: {
      discoverVerse: "Descubrir Versículo de Hoy",
      scrollButton: "Explorar Versículos",
      readFullChapter: "Leer capítulo completo",
      backToHome: "Volver al inicio",
      scrollHintMobile: "Desliza hacia arriba para ver otro",
      scrollHintDesktop: "Desplázate o usa las teclas ↑ ↓",
      loadError: "No se pudo cargar otro versículo.",
      retry: "Reintentar",
      aboutLabel: "Acerca de",
      aboutMessage: "Un espacio tranquilo para la Escritura diaria. Hecho con cariño.",
    },
  },
  pt: {
    code: "pt",
    name: "Português",
    helloAoTranslationId: "por_blj", // Bíblia Livre (Closest public domain)
    youVersionId: "4542", // AVM (Bíblia Sagrada Ave-Maria - Catholic)
    labels: {
      discoverVerse: "Descobrir Versículo de Hoje",
      scrollButton: "Explorar Versículos",
      readFullChapter: "Ler capítulo completo",
      backToHome: "Voltar ao início",
      scrollHintMobile: "Deslize para cima para o próximo",
      scrollHintDesktop: "Role ou use as teclas ↑ ↓",
      loadError: "Não foi possível carregar outro versículo.",
      retry: "Tentar novamente",
      aboutLabel: "Sobre",
      aboutMessage: "Um espaço tranquilo para a Escritura diária. Feito com carinho.",
    },
  },
  it: {
    code: "it",
    name: "Italiano",
    helloAoTranslationId: "ita_dio", // Diodati (Closest public domain)
    youVersionId: "1196", // ICL00D (Traduzione Interconfessionale in Lingua Corrente, with Deuterocanonicals)
    labels: {
      discoverVerse: "Scopri il versetto di oggi",
      scrollButton: "Scorri Versetti",
      readFullChapter: "Leggi il capitolo completo",
      backToHome: "Torna alla home",
      scrollHintMobile: "Scorri verso l'alto per il prossimo",
      scrollHintDesktop: "Scorri o usa i tasti ↑ ↓",
      loadError: "Impossibile caricare un altro versetto.",
      retry: "Riprova",
      aboutLabel: "Info",
      aboutMessage: "Uno spazio tranquillo per la Scrittura quotidiana. Fatto con cura.",
    },
  },
  fr: {
    code: "fr",
    name: "Français",
    helloAoTranslationId: "fra_ncl", // Sainte Bible néo-Crampon Libre (Catholic)
    youVersionId: "504", // BCC1923 (Bible catholique Crampon 1923)
    labels: {
      discoverVerse: "Découvrir le verset du jour",
      scrollButton: "Parcourir les versets",
      readFullChapter: "Lire le chapitre complet",
      backToHome: "Retour à l'accueil",
      scrollHintMobile: "Glissez vers le haut pour le suivant",
      scrollHintDesktop: "Faites défiler ou utilisez ↑ ↓",
      loadError: "Impossible de charger un autre verset.",
      retry: "Réessayer",
      aboutLabel: "À propos",
      aboutMessage: "Un espace paisible pour l'Écriture quotidienne. Fait avec soin.",
    },
  },
};

export const DEFAULT_LANGUAGE: SupportedLanguage = "en";
