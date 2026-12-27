import type { Lesson } from "@/lib/learning-content";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

const MAX_DESCRIPTION_LENGTH = 158;

/** Explanations that only introduce a lesson and are repeated across several of them. */
const GENERIC_EXPLANATION = /^Quyidagi darsni diqqat bilan o‘rganing/;

const LETTER_GLYPHS: Record<string, string> = {
  alif: "ا",
  ro: "ر",
  za: "ز",
  mim: "م",
  ta: "ت",
  nun: "ن",
  ya: "ي",
  ba: "ب",
  kaf: "ك",
  lam: "ل",
  vav: "و",
  "ha-first": "ه",
  fa: "ف",
  qof: "ق",
  shin: "ش",
  sin: "س",
  sa: "ث",
  sod: "ص",
  to: "ط",
  jim: "ج",
  xo: "خ",
  ha: "ح",
  ghayn: "غ",
  ayn: "ع",
  dal: "د",
  Dod: "ض",
  zal: "ذ",
  zo: "ظ",
};

const TITLE_OVERRIDES: Record<string, string> = {
  alphabet: "Arab alifbosi — 28 ta harf talaffuzi",
  harakatlar: "Harakatlar: fatha, kasra, domma",
  "suralar-boshlanishi": "Muqattaot harflari (الم, طه, يس)",
};

export function truncateDescription(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESCRIPTION_LENGTH) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "")}…`;
}

function lessonName(lesson: Lesson) {
  return lesson.title.replace(/[«»']/g, "").trim();
}

export function lessonTitle(lesson: Lesson) {
  const glyph = LETTER_GLYPHS[lesson.id];
  const name = lessonName(lesson);
  const title =
    TITLE_OVERRIDES[lesson.id] ??
    (glyph
      ? `${name} (${glyph}) — talaffuzi va misollar`
      : lesson.duas?.length
        ? `${name} — arabcha matni va tarjimasi`
        : `${name} — arab tili darsi`);
  return `${title} | ${SITE_NAME}`;
}

export function lessonDescription(lesson: Lesson) {
  if (lesson.duas?.length) {
    const names = lesson.duas.map((dua) => dua.uzbekName).join(", ");
    const audio = lesson.duas.every((dua) => dua.audioUrls?.length) ? " va audio talaffuzi" : "";
    return truncateDescription(`${names}: arabcha matni, o‘zbekcha tarjimasi${audio}.`);
  }

  const hasAudio = lesson.exampleAudioUrls?.some(Boolean);
  const examples = `${lesson.examples.length} ta arabcha misol${hasAudio ? " audio talaffuzi bilan" : ""}`;
  const explanation = lesson.explanation?.replace(/\s+/g, " ").trim() ?? "";
  if (!explanation || GENERIC_EXPLANATION.test(explanation)) {
    const name = TITLE_OVERRIDES[lesson.id] ?? lessonName(lesson);
    return truncateDescription(`${name}: ${SITE_NAME} kitobi bo‘yicha onlayn dars, ${examples}.`);
  }

  const withExamples = `${explanation} Darsda ${examples}.`;
  return withExamples.length <= MAX_DESCRIPTION_LENGTH
    ? withExamples
    : truncateDescription(explanation);
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function lessonJsonLd(lesson: Lesson) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: lessonName(lesson),
    description: lessonDescription(lesson),
    url: absoluteUrl(`/lessons/${lesson.id}`),
    inLanguage: "uz",
    learningResourceType: "Lesson",
    isAccessibleForFree: true,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
  };
}
