import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import DayNightToggle from "@/components/day-night-toggle";
import {
  ArrowRight,
  ArrowLeft,
  Book,
  Book1,
  Check,
  TickCircle,
  ArrowRight2,
  Clock,
  Edit2,
  Export,
  Flag,
  Heart,
  Task,
  Lock,
  Unlock,
  Minus,
  Pause,
  Play,
  Add,
  SearchNormal,
  MagicStar,
  Cup,
  TrendUp,
  VolumeHigh,
  CloseCircle,
  Youtube,
  InfoCircle,
} from "iconsax-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useLearning } from "@/components/learning-provider";
import { PronunciationPractice } from "@/components/pronunciation-practice";
import { getSharedAudio, isAbortError, playExclusive, releaseAudio, stopActiveAudio } from "@/lib/audio-playback";
import { resolvePlayableAudioUrl } from "@/lib/protected-audio";
import { chapters, lessons, questions, scoreAnswers, clampZoom } from "@/lib/learning-content";
import type { Dua } from "@/lib/learning-content";
import { clampUiScale, uiScaleToPercent, MAX_UI_SCALE, MIN_UI_SCALE } from "@/lib/learning-storage";
import arabicLearningImage from "@/assets/images/chapter-arabic-learning.webp";
import harakatImage from "@/assets/images/chapter-harakatlar.webp";
import duasImage from "@/assets/images/chapter-duas.webp";

const chapterImages: Record<number, string> = {
  1: arabicLearningImage,
  2: harakatImage,
  4: duasImage,
};

const skillTones = ["listening", "speaking", "vocab", "grammar"] as const;
const skillIcons = [Book1, VolumeHigh, Heart, MagicStar] as const;

const CHAPTER1_LETTER_CARDS: Record<string, { letter: string; icon: string; color: string; tint: string }> = {
  alif: { letter: "ا", icon: "/images/alphabet/alif.webp", color: "#c28446", tint: "rgba(194, 132, 70, 0.12)" },
  ro: { letter: "ر", icon: "/images/alphabet/ro.webp", color: "#2b7de9", tint: "rgba(43, 125, 233, 0.12)" },
  za: { letter: "ز", icon: "/images/alphabet/za.webp", color: "#c27828", tint: "rgba(194, 120, 40, 0.12)" },
  mim: { letter: "م", icon: "/images/alphabet/mim.webp", color: "#ec407a", tint: "rgba(236, 64, 122, 0.12)" },
  ta: { letter: "ت", icon: "/images/alphabet/ta.webp", color: "#e53935", tint: "rgba(229, 57, 53, 0.11)" },
  nun: { letter: "ن", icon: "/images/alphabet/nun.webp", color: "#f59e0b", tint: "rgba(245, 158, 11, 0.12)" },
  ya: { letter: "ي", icon: "/images/alphabet/ya.webp", color: "#1e88e5", tint: "rgba(30, 136, 229, 0.12)" },
  ba: { letter: "ب", icon: "/images/alphabet/ba.webp", color: "#12a5c8", tint: "rgba(18, 165, 200, 0.12)" },
  kaf: { letter: "ك", icon: "/images/alphabet/kaf.webp", color: "#7cb342", tint: "rgba(124, 179, 66, 0.12)" },
  lam: { letter: "ل", icon: "/images/alphabet/lam.webp", color: "#7cb342", tint: "rgba(124, 179, 66, 0.12)" },
  vav: { letter: "و", icon: "/images/alphabet/vav.webp", color: "#ab47bc", tint: "rgba(171, 71, 188, 0.12)" },
  "ha-first": { letter: "ه", icon: "/images/alphabet/ha_yumshoq.webp", color: "#5c6bc0", tint: "rgba(92, 107, 192, 0.12)" },
  fa: { letter: "ف", icon: "/images/alphabet/fa.webp", color: "#8e24aa", tint: "rgba(142, 36, 170, 0.12)" },
  qof: { letter: "ق", icon: "/images/alphabet/qof.webp", color: "#c88a4b", tint: "rgba(200, 138, 75, 0.12)" },
  shin: { letter: "ش", icon: "/images/alphabet/shin.webp", color: "#43a047", tint: "rgba(67, 160, 71, 0.12)" },
  sin: { letter: "س", icon: "/images/alphabet/sin.webp", color: "#ec407a", tint: "rgba(236, 64, 122, 0.12)" },
  sa: { letter: "ث", icon: "/images/alphabet/sa.webp", color: "#8e5bf5", tint: "rgba(142, 91, 245, 0.12)" },
  sod: { letter: "ص", icon: "/images/alphabet/sod.webp", color: "#1e88e5", tint: "rgba(30, 136, 229, 0.12)" },
  to: { letter: "ط", icon: "/images/alphabet/to.webp", color: "#2196f3", tint: "rgba(33, 150, 243, 0.12)" },
  jim: { letter: "ج", icon: "/images/alphabet/jim.webp", color: "#f57c00", tint: "rgba(245, 124, 0, 0.12)" },
  xo: { letter: "خ", icon: "/images/alphabet/xo.webp", color: "#ec407a", tint: "rgba(236, 64, 122, 0.12)" },
  ha: { letter: "ح", icon: "/images/alphabet/ha_qattiq.webp", color: "#2196f3", tint: "rgba(33, 150, 243, 0.12)" },
  ghayn: { letter: "غ", icon: "/images/alphabet/goyn.webp", color: "#1e88e5", tint: "rgba(30, 136, 229, 0.12)" },
  ayn: { letter: "ع", icon: "/images/alphabet/ayn.webp", color: "#f06292", tint: "rgba(240, 98, 146, 0.12)" },
  dal: { letter: "د", icon: "/images/alphabet/dal.webp", color: "#1e88e5", tint: "rgba(30, 136, 229, 0.12)" },
  Dod: { letter: "ض", icon: "/images/alphabet/dod.webp", color: "#00acc1", tint: "rgba(0, 172, 193, 0.12)" },
  zal: { letter: "ذ", icon: "/images/alphabet/zal.webp", color: "#5e9e23", tint: "rgba(94, 158, 35, 0.12)" },
  zo: { letter: "ظ", icon: "/images/alphabet/zo.webp", color: "#ab47bc", tint: "rgba(171, 71, 188, 0.12)" },
};

type AlphabetVisual = {
  color: string;
  tint: string;
};

const ALPHABET_VISUALS: Record<string, AlphabetVisual> = {
  "ا": { color: "#c28446", tint: "rgba(194, 132, 70, 0.11)" },
  "ب": { color: "#12a5c8", tint: "rgba(18, 165, 200, 0.11)" },
  "ت": { color: "#e53935", tint: "rgba(229, 57, 53, 0.10)" },
  "ث": { color: "#8e5bf5", tint: "rgba(142, 91, 245, 0.11)" },
  "ج": { color: "#f57c00", tint: "rgba(245, 124, 0, 0.11)" },
  "ح": { color: "#2196f3", tint: "rgba(33, 150, 243, 0.11)" },
  "خ": { color: "#ec407a", tint: "rgba(236, 64, 122, 0.11)" },
  "د": { color: "#1e88e5", tint: "rgba(30, 136, 229, 0.11)" },
  "ذ": { color: "#5e9e23", tint: "rgba(94, 158, 35, 0.11)" },
  "ر": { color: "#2b7de9", tint: "rgba(43, 125, 233, 0.11)" },
  "ز": { color: "#c27828", tint: "rgba(194, 120, 40, 0.11)" },
  "س": { color: "#ec407a", tint: "rgba(236, 64, 122, 0.11)" },
  "ش": { color: "#43a047", tint: "rgba(67, 160, 71, 0.11)" },
  "ص": { color: "#1e88e5", tint: "rgba(30, 136, 229, 0.11)" },
  "ض": { color: "#00acc1", tint: "rgba(0, 172, 193, 0.11)" },
  "ط": { color: "#2196f3", tint: "rgba(33, 150, 243, 0.11)" },
  "ظ": { color: "#ab47bc", tint: "rgba(171, 71, 188, 0.11)" },
  "ع": { color: "#f06292", tint: "rgba(240, 98, 146, 0.11)" },
  "غ": { color: "#1e88e5", tint: "rgba(30, 136, 229, 0.11)" },
  "ف": { color: "#8e24aa", tint: "rgba(142, 36, 170, 0.11)" },
  "ق": { color: "#c88a4b", tint: "rgba(200, 138, 75, 0.11)" },
  "ك": { color: "#7cb342", tint: "rgba(124, 179, 66, 0.11)" },
  "ل": { color: "#7cb342", tint: "rgba(124, 179, 66, 0.11)" },
  "م": { color: "#ec407a", tint: "rgba(236, 64, 122, 0.11)" },
  "ن": { color: "#f59e0b", tint: "rgba(245, 158, 11, 0.12)" },
  "و": { color: "#ab47bc", tint: "rgba(171, 71, 188, 0.11)" },
  "ه": { color: "#5c6bc0", tint: "rgba(92, 107, 192, 0.11)" },
  "ي": { color: "#1e88e5", tint: "rgba(30, 136, 229, 0.11)" },
  "لا": { color: "#0b6dff", tint: "rgba(11, 109, 255, 0.10)" },
};

// Lokal ishlab chiqishda darslar ochiq; productionda ketma-ket qulf ishlaydi.
const SEQUENTIAL_LESSON_ACCESS_ENABLED = !import.meta.env.DEV;
export function HomePage() {
  const state = useLearning();
  const fallbackLesson = lessons[0]!;
  const fallbackChapter = chapters[0]!;
  const activeRecentId = state.recent.find((id) => !state.completed.includes(id));
  const current =
    (activeRecentId ? lessons.find((lesson) => lesson.id === activeRecentId) : null) ??
    lessons.find((lesson) => !state.completed.includes(lesson.id)) ??
    fallbackLesson;
  const currentChapter = chapters.find((chapter) => chapter.id === current.chapter) ?? fallbackChapter;
  const progress = Math.round((state.completed.length / lessons.length) * 100);
  const ringCircumference = 2 * Math.PI * 38;
  const ringDashOffset = ringCircumference * (1 - progress / 100);

  return (
    <main className="page dashboard lingora-dashboard">
      <div className="dashboard-grid">
        <div className="dashboard-main-col">
          <section className="hero-banner" aria-label="Xush kelibsiz banneri">
            <img className="hero-bg-img" src="/images/lingora-hero-bird.webp" alt="Muallimi Soniy qushchasi" width={960} height={540} fetchPriority="high" decoding="async" />
            <div className="hero-scrim" aria-hidden="true" />
            <div className="hero-content">
              <div className="eyebrow">MUALLIMI SONIY BILAN O‘RGANING</div>
              <p className="hero-title">
                Assalomu alaykum
                {state.profileName ? (
                  <>
                    ,{" "}
                    <span className="hero-name-row">
                      <span className="hero-name">{state.profileName}</span>
                      <span className="wave-hand" aria-hidden="true">👋</span>
                    </span>
                  </>
                ) : (
                  <span className="wave-hand" aria-hidden="true"> 👋</span>
                )}
              </p>
              <h1 className="hero-sub">Muallimi Soniy bilan arab alifbosini qadamma-qadam o‘rganing.</h1>
              <Button asChild size="lg" className="hero-cta-btn">
                <Link to="/lessons/$lessonId" params={{ lessonId: current.id }}>
                  {state.completed.length ? "Davom etish" : "Boshlash"} <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>
          <section className="home-section continue-section">
            <SectionHeading title="O‘rganishni davom ettiring" link="Barchasi" />
            <Link to="/lessons/$lessonId" params={{ lessonId: current.id }} className="continue-card">
              <img className="continue-thumb" src={chapterImages[currentChapter.id]} alt="" width={78} height={78} decoding="async" />
              <div className="continue-info">
                <div className="eyebrow">{currentChapter.title}</div>
                <h3>{current.title}</h3>
                <p><Clock size={13} /> {current.examples.length ? current.examples.length + " ta misol" : current.page + "-sahifa"}</p>
              </div>
              <span className="round-arrow"><ArrowRight size={19} /></span>
            </Link>
          </section>
          <section className="home-section skills-section">
            <SectionHeading title="Bilimlaringizni rivojlantiring" />
            <div className="course-grid">
              {chapters.map((chapter, index) => {
                const chapterLessons = lessons.filter((lesson) => lesson.chapter === chapter.id);
                const skillTone = skillTones[index % skillTones.length]!;
                const SkillIcon = skillIcons[index % skillIcons.length]!;
                return (
                  <Link to="/lessons/$lessonId" params={{ lessonId: chapterLessons[0]!.id }} key={chapter.id} className={`course-card skill-card ${skillTone}`}>
                    <span className={`skill-badge ${skillTone}`}><SkillIcon size={18} /></span>
                    <div className="skill-meta">
                      <h3>{chapter.title}</h3>
                      <p>{chapter.subtitle}</p>
                      <span className="skill-count">{chapterLessons.length} ta dars</span>
                    </div>
                    <ArrowRight size={16} className="skill-arrow" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
        <aside className="dashboard-aside home-right-rail">
          <section className="journey-panel home-panel">
            <div className="aside-heading"><h3>O‘quv natijasi</h3><TrendUp size={17} /></div>
            <div className="goal-body">
              <div className="goal-ring-wrap">
                <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true">
                  <circle cx="46" cy="46" r="38" fill="none" stroke="var(--border)" strokeWidth="8" />
                  <circle
                    cx="46"
                    cy="46"
                    r="38"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                    transform="rotate(-90 46 46)"
                  />
                </svg>
                <div className="goal-ring-center">
                  <strong className="goal-minutes">{progress}%</strong>
                  <span className="goal-today">{state.completed.length} / {lessons.length}</span>
                </div>
              </div>
              <div className="goal-copy">
                <strong>{state.completed.length} ta dars</strong>
                <span>{lessons.length} ta darsdan bajarildi</span>
              </div>
            </div>
            <div className="progress-track"><div style={{ width: progress + "%" }} /></div>
            <p className="home-progress-caption">Bajarilgan darslaringiz</p>
          </section>
          <section className="journey-panel home-panel roadmap-panel">
            <div className="aside-heading"><h3>Sizning o‘quv yo‘nalishingiz</h3><Book size={17} /></div>
            <div className="journey-list">
              {chapters.map((chapter, index) => {
                const chapterLessons = lessons.filter((lesson) => lesson.chapter === chapter.id);
                const completed = chapterLessons.filter((lesson) => state.completed.includes(lesson.id)).length;
                return (
                  <Link to="/lessons/$lessonId" params={{ lessonId: chapterLessons[0]!.id }} key={chapter.id}>
                    <span className={"journey-node " + (completed ? "current" : "")}>{completed ? <TickCircle size={15} /> : index + 1}</span>
                    <span><strong>{chapter.title}</strong><small>{completed} / {chapterLessons.length} dars</small></span>
                    <ArrowRight2 size={15} />
                  </Link>
                );
              })}
            </div>
          </section>
          <section className="knowledge-panel home-panel">
            <div className="aside-heading"><h3>Bilimingiz</h3><MagicStar size={17} /></div>
            <div className="knowledge-stats">
              <div><span className="knowledge-icon blue"><Book size={17} /></span><span><small>O‘rganilgan darslar</small><strong>{state.completed.length}</strong></span></div>
              <div><span className="knowledge-icon coral"><Task size={17} /></span><span><small>Bajarilgan testlar</small><strong>{state.completedTests}</strong></span></div>
            </div>
            <Button variant="outline" asChild><Link to="/tests" search={{ lessonId: undefined }}>Sinash <ArrowRight /></Link></Button>
          </section>
        </aside>
      </div>
      <AboutSection />
    </main>
  );
}
function AboutSection() {
  return (
    <section className="home-about" aria-labelledby="home-about-title">
      <h2 id="home-about-title">Muallimi Soniy haqida</h2>
      <p>
        «Muallimi Soniy» (<span lang="ar" dir="rtl">معلم ثاني</span>, Муаллими соний) — Ahmad Hodiy Maqsudiyning arab
        alifbosidan boshlab, qoidalar, misollar va mashqlar orqali o‘qishni o‘rgatuvchi kitobi. Bu saytda kitob asosida{" "}
        {lessons.length} ta bepul onlayn dars tayyorlangan: izohlar, arabcha misollar, audio talaffuz va testlar.
      </p>
      <div className="home-about-grid">
        <div>
          <h3>Arab alifbosida nechta harf bor?</h3>
          <p>
            Arab alifbosida 28 ta harf bor. Ular o‘ngdan chapga yoziladi, har bir harf alohida, so‘z boshida, o‘rtasida va
            oxirida keladigan shakllarga ega.{" "}
            <Link to="/lessons/$lessonId" params={{ lessonId: "alphabet" }}>Arab alifbosi darsi</Link>
          </p>
        </div>
        <div>
          <h3>Darslarda nimalar o‘rgatiladi?</h3>
          <p>
            Avval harflar va harakatlar (fatha, kasra, domma), keyin madd, tashdid, tanvin, vaqf va idg‘om, oxirida imon
            kalimalari. <Link to="/lessons">Barcha arab tili darslari</Link>
          </p>
        </div>
        <div>
          <h3>Muallimi Soniy kitobini PDF yuklab olsa bo‘ladimi?</h3>
          <p>
            Ha, kitobning asl nusxasini PDF shaklida bepul yuklab olish mumkin.{" "}
            <Link to="/source">Muallimi Soniy PDF</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
function SectionHeading({ title, link }: { title: string; link?: string }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {link && (
        <Link to="/lessons">
          {link}
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}
export function LessonsPage() {
  const state = useLearning();
  const [search, setSearch] = useState("");
  const [chapter, setChapter] = useState<number>(chapters[0]!.id);
  const matching = lessons.filter((l) => l.title.toLowerCase().includes(search.toLowerCase()));
  const filtered = matching.filter((l) => l.chapter === chapter);
  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">O‘QUV KUTUBXONASI</div>
          <h1>Arab tili darslari</h1>
          <p>Harfdan ravon o‘qishgacha — qadamma-qadam.</p>
        </div>
        <div className="count-label">
          <Book size={17} /> {lessons.length} ta dars
        </div>
      </div>
      <div className="catalog-toolbar">
        <div className="filter-tabs">
          {chapters.map((c) => (
            <Button
              key={c.id}
              variant={chapter === c.id ? "default" : "ghost"}
              onClick={() => setChapter(c.id)}
            >
              {c.title}
            </Button>
          ))}
        </div>
        <label className="search-field">
          <SearchNormal size={17} />
          <input
            aria-label="Dars qidirish"
            placeholder="Dars qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      {/* Inactive tabs stay in the HTML (hidden) so every lesson link is crawlable. */}
      {chapters
        .map((c) => {
          const list = matching.filter((l) => l.chapter === c.id);
          return list.length ? (
            <section className="catalog-section" key={c.id} hidden={c.id !== chapter}>
              <div className="section-heading">
                <h2>
                  <span className={`chapter-icon ${c.tone}`}>
                    {String(chapters.findIndex((item) => item.id === c.id) + 1).padStart(2, "0")}
                  </span>
                  {c.title}
                </h2>
                <span>{list.length} ta dars</span>
              </div>
              {c.id === 1 ? (
                <>
                  {list.some((l) => !CHAPTER1_LETTER_CARDS[l.id]) && (
                    <div className="alphabet-intro-grid">
                      {list
                        .filter((l) => !CHAPTER1_LETTER_CARDS[l.id])
                        .map((l) => {
                          const lessonIndex = lessons.findIndex((lesson) => lesson.id === l.id);
                          const isUnlocked =
                            lessonIndex === 0 ||
                            lessons.slice(0, lessonIndex).every((lesson) => state.completed.includes(lesson.id));
                          const isLocked = SEQUENTIAL_LESSON_ACCESS_ENABLED && !isUnlocked;
                          const isDone = state.completed.includes(l.id);
                          return (
                            <Link
                              to="/lessons/$lessonId"
                              params={{ lessonId: l.id }}
                              key={l.id}
                              className={`alphabet-intro-card${isLocked ? " is-locked" : ""}${isDone ? " is-done" : ""}`}
                              aria-disabled={isLocked}
                              tabIndex={isLocked ? -1 : undefined}
                              onClick={(event) => {
                                if (isLocked) event.preventDefault();
                              }}
                            >
                              <span className="alphabet-intro-glyph" lang="ar" dir="rtl">
                                {l.id === "alphabet" ? "أ ب ت" : "ـَ ـِ ـُ"}
                              </span>
                              <div className="alphabet-intro-meta">
                                <h3>{l.title}</h3>
                                <span>{l.page}-sahifa</span>
                              </div>
                              <span className="lesson-access" aria-label={isLocked ? "Dars qulflangan" : "Dars ochiq"}>
                                {isLocked ? <Lock size={16} /> : isDone ? <TickCircle size={16} /> : <Unlock size={16} />}
                              </span>
                            </Link>
                          );
                        })}
                    </div>
                  )}
                  <div className="alphabet-catalog-grid" dir="rtl">
                    {list
                      .filter((l) => Boolean(CHAPTER1_LETTER_CARDS[l.id]))
                      .map((l) => {
                        const card = CHAPTER1_LETTER_CARDS[l.id]!;
                        const lessonIndex = lessons.findIndex((lesson) => lesson.id === l.id);
                        const isUnlocked =
                          lessonIndex === 0 ||
                          lessons.slice(0, lessonIndex).every((lesson) => state.completed.includes(lesson.id));
                        const isLocked = SEQUENTIAL_LESSON_ACCESS_ENABLED && !isUnlocked;
                        const isDone = state.completed.includes(l.id);
                        return (
                          <Link
                            to="/lessons/$lessonId"
                            params={{ lessonId: l.id }}
                            key={l.id}
                            className={`alphabet-catalog-card${isLocked ? " is-locked" : ""}${isDone ? " is-done" : ""}`}
                            style={{ "--alpha-tint": card.tint } as CSSProperties}
                            aria-disabled={isLocked}
                            tabIndex={isLocked ? -1 : undefined}
                            onClick={(event) => {
                              if (isLocked) event.preventDefault();
                            }}
                          >
                            <div className="alphabet-catalog-top">
                              <span className="alphabet-catalog-letter" lang="ar" style={{ color: card.color }}>
                                {card.letter}
                              </span>
                              <span className="alphabet-icon-wrap" aria-hidden="true">
                                <img className="alphabet-icon" src={card.icon} alt="" width={45} height={45} loading="lazy" decoding="async" />
                              </span>
                            </div>
                            <div className="alphabet-catalog-bottom" dir="ltr">
                              <span className="alphabet-catalog-title">{l.title}</span>
                              <span className="alphabet-catalog-state" aria-label={isLocked ? "Dars qulflangan" : "Dars ochiq"}>
                                {isLocked ? <Lock size={14} /> : isDone ? <TickCircle size={14} /> : <ArrowRight2 size={14} />}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                  </div>
                </>
              ) : (
                <div className="lesson-list">
                  {list.map((l, i) => {
                    const lessonIndex = lessons.findIndex((lesson) => lesson.id === l.id);
                    const isUnlocked =
                      lessonIndex === 0 ||
                      lessons.slice(0, lessonIndex).every((lesson) => state.completed.includes(lesson.id));
                    const isLocked = SEQUENTIAL_LESSON_ACCESS_ENABLED && !isUnlocked;
                    return (
                      <Link
                        to="/lessons/$lessonId"
                        params={{ lessonId: l.id }}
                        key={l.id}
                        className={`lesson-row ${isLocked ? "lesson-row--locked" : ""}`}
                        aria-disabled={isLocked}
                        tabIndex={isLocked ? -1 : undefined}
                        onClick={(event) => {
                          if (isLocked) event.preventDefault();
                        }}
                      >
                        <span className="lesson-number">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                          <h3>{l.title}</h3>
                        </div>
                        <span className="lesson-page">{l.page}-sahifa</span>
                        <span className="lesson-access" aria-label={isLocked ? "Dars qulflangan" : "Dars ochiq"}>
                          {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
                        </span>
                        <ArrowRight2 size={17} />
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          ) : null;
        })}
      {!filtered.length && (
        <div className="empty-state lessons-empty-state">
          <SearchNormal className="lessons-empty-icon" size={26} />
          <h3>Dars topilmadi</h3>
          <p>Boshqa so‘z bilan qidiring.</p>
        </div>
      )}
    </main>
  );
}
function getYouTubeEmbedUrl(url: string): string {
  if (!url) return "";
  if (url.includes("embed/")) return url;
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/,
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  if (/^[\w-]{11}$/.test(url.trim())) {
    return `https://www.youtube.com/embed/${url.trim()}`;
  }
  return url;
}

function getYouTubeWatchUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `https://www.youtube.com/watch?v=${url.trim()}`;
}

function FormattedExplanation({ text }: { text: string }) {
  if (!text) return null;
  const paragraphs = text.split("\n\n");
  return (
    <div className="explanation-body" lang="uz">
      {paragraphs.map((p, pIdx) => {
        const lines = p.split("\n");
        return (
          <p key={pIdx}>
            {lines.map((line, lIdx) => (
              <span key={lIdx} className="line-segment">
                {renderFormattedLine(line)}
                {lIdx < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function renderFormattedLine(line: string) {
  const regex = /(\(ـَ\)|\(ـِ\)|\(ـُ\)|\[ـَ\]|\[ـِ\]|\[ـُ\])/g;
  const parts = line.split(regex);
  return parts.map((part, idx) => {
    if (part === "(ـَ)" || part === "[ـَ]") {
      return (
        <span key={idx} className="harakat-badge fatha" lang="ar" title="Fatha (a)">
          ـَ
        </span>
      );
    }
    if (part === "(ـِ)" || part === "[ـِ]") {
      return (
        <span key={idx} className="harakat-badge kasra" lang="ar" title="Kasra (i)">
          ـِ
        </span>
      );
    }
    if (part === "(ـُ)" || part === "[ـُ]") {
      return (
        <span key={idx} className="harakat-badge zamma" lang="ar" title="Zamma (u)">
          ـُ
        </span>
      );
    }
    return part;
  });
}

const ARABIC_FONT_BOUNDS = {
  desktop: { min: 30, max: 56 },
  mobile: { min: 24, max: 44 },
} as const;

function getPreferredArabicFontSize(zoom: number, mobile: boolean) {
  const bounds = mobile ? ARABIC_FONT_BOUNDS.mobile : ARABIC_FONT_BOUNDS.desktop;
  return Math.round(bounds.min + ((bounds.max - bounds.min) * zoom) / 4);
}

function ArabicExample({
  text,
  selected,
  playing,
  audioUrl,
  zoom,
  visual,
  onSelect,
  onSave,
}: {
  text: string;
  selected: boolean;
  playing: boolean;
  audioUrl: string | undefined;
  zoom: number;
  visual?: AlphabetVisual | undefined;
  onSelect: () => void;
  onSave: ((value: string) => Promise<void>) | undefined;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const editorCardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState<number>(ARABIC_FONT_BOUNDS.desktop.min);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(text);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setValue(text), [text]);

  useEffect(() => {
    const card = editing ? editorCardRef.current : cardRef.current;
    const word = textRef.current;
    if (!card || !word) return;

    let active = true;
    const fitText = () => {
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const bounds = mobile ? ARABIC_FONT_BOUNDS.mobile : ARABIC_FONT_BOUNDS.desktop;
      const styles = window.getComputedStyle(card);
      const availableWidth =
        card.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      let nextSize = getPreferredArabicFontSize(zoom, mobile);

      word.style.fontSize = `${nextSize}px`;
      while (nextSize > bounds.min && word.getBoundingClientRect().width > availableWidth) {
        nextSize -= 1;
        word.style.fontSize = `${nextSize}px`;
      }

      if (active) setFontSize((current) => (current === nextSize ? current : nextSize));
    };

    const resizeObserver = new ResizeObserver(fitText);
    resizeObserver.observe(card);
    fitText();
    window.addEventListener("resize", fitText);
    void document.fonts?.ready.then(fitText);

    return () => {
      active = false;
      resizeObserver.disconnect();
      window.removeEventListener("resize", fitText);
    };
  }, [editing, text, zoom]);

  const save = async () => {
    if (!onSave) return;
    if (!value.trim()) {
      setError("Misol bo‘sh bo‘lishi mumkin emas.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(value);
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Saqlab bo‘lmadi.");
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div ref={editorCardRef} className="arabic-example arabic-example-editor" lang="ar">
        <input
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void save();
            if (event.key === "Escape") {
              setValue(text);
              setEditing(false);
            }
          }}
          aria-label="Arabcha misolni tahrirlash"
        />
        <button type="button" onClick={() => void save()} disabled={saving}>
          {saving ? "..." : "Saqlash"}
        </button>
        {error ? <small className="arabic-example-error">{error}</small> : null}
      </div>
    );
  }

  return (
    <Button
      ref={cardRef}
      variant="ghost"
      className={
        "arabic-example " +
        (visual ? "arabic-example--alphabet " : "") +
        (selected ? "selected" : "")
      }
      style={visual ? ({ "--alpha-tint": visual.tint } as CSSProperties) : undefined}
      lang="ar"
      aria-pressed={selected}
      onClick={onSelect}
      onDoubleClick={
        import.meta.env.DEV && onSave
          ? () => {
              setError("");
              setEditing(true);
            }
          : undefined
      }
      title={import.meta.env.DEV
        ? audioUrl
          ? "Tinglash uchun bosing, tahrirlash uchun ikki marta bosing"
          : "Tahrirlash uchun ikki marta bosing"
        : undefined}
    >
      <span
        ref={textRef}
        className={visual ? "alphabet-letter" : undefined}
        style={{ fontSize, color: visual?.color }}
      >
        {text}
      </span>
      {playing ? <span className="sr-only">Audio ijro etilmoqda</span> : null}
    </Button>
  );
}

function DuaCards({ duas }: { duas: Dua[] }) {
  return (
    <div className="dua-list">
      {duas.map((dua, index) => (
        <article className="dua-card" key={dua.uzbekName}>
          <div className="dua-card-heading">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2>{dua.uzbekName}</h2>
            </div>
            {dua.audioUrls?.length ? (
              <LessonAudioButton audioUrls={dua.audioUrls} title={dua.uzbekName} />
            ) : null}
          </div>
          <div className="dua-arabic-name" lang="ar" dir="rtl">
            <p>{dua.arabicName}</p>
          </div>
          <div className="dua-arabic-text" lang="ar" dir="rtl">
            <p>{dua.arabicText}</p>
          </div>
          <div className="dua-translation">
            <p>{dua.translation}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const lesson = lessons.find((l) => l.id === id);
  const state = useLearning();
  const [selected, setSelected] = useState<string | null>(null);
  const [modal, setModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<{
    title: string;
    url: string;
    embedUrl: string;
    watchUrl: string;
  } | null>(null);
  const [explanation, setExplanation] = useState("");
  const [sent, setSent] = useState(false);
  const [editedExamples, setEditedExamples] = useState<Record<number, string>>({});
  const exampleAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingExampleIndex, setPlayingExampleIndex] = useState<number | null>(null);
  useEffect(() => {
    if (lesson) state.openLesson(lesson.id);
  }, [id]);
  useEffect(() => {
    return () => {
      exampleAudioRef.current?.pause();
      releaseAudio(exampleAudioRef.current);
      exampleAudioRef.current = null;
    };
  }, [id]);
  if (!lesson)
    return (
      <main className="page empty-state">
        <h1>Dars topilmadi</h1>
        <Button asChild>
          <Link to="/lessons">Darslarga qaytish</Link>
        </Button>
      </main>
    );
  const index = lessons.indexOf(lesson);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const lessonNumber = index + 1;
  const titleAudioUrls = lesson.audioUrls ?? [];
  const playExampleAudio = (audioUrl: string | undefined, exampleIndex: number) => {
    if (!audioUrl) return;

    const currentAudio = exampleAudioRef.current;
    if (currentAudio && playingExampleIndex === exampleIndex && !currentAudio.paused) {
      currentAudio.pause();
      setPlayingExampleIndex(null);
      return;
    }

    currentAudio?.pause();
    const audio = getSharedAudio();
    exampleAudioRef.current = audio;
    setPlayingExampleIndex(exampleIndex);
    audio.addEventListener("ended", () => setPlayingExampleIndex(null), { once: true });
    audio.addEventListener("pause", () => setPlayingExampleIndex(null), { once: true });
    audio.addEventListener("error", () => setPlayingExampleIndex(null), { once: true });
    void resolvePlayableAudioUrl(audioUrl)
      .then((playableUrl) => {
        audio.src = playableUrl;
        return playExclusive(audio);
      })
      .catch(() => setPlayingExampleIndex(null));
  };
  const lessonVideos = (lesson.videos ?? []).map((v, i) => {
    const rawUrl = typeof v === "string" ? v : v.url;
    const customTitle = typeof v === "object" && v.title ? v.title : null;
    const defaultTitle =
      lesson.videos!.length > 1
        ? `${lessonNumber}-dars · ${i + 1}-qism`
        : `${lessonNumber}-dars video darsi`;
    return {
      title: customTitle ?? defaultTitle,
      url: rawUrl,
      embedUrl: getYouTubeEmbedUrl(rawUrl),
      watchUrl: getYouTubeWatchUrl(rawUrl),
    };
  });
  return (
    <main className="page lesson-page-layout">
      <Link className="back-link" to="/lessons">
        <ArrowLeft size={16} /> Barcha darslar
      </Link>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            0{lesson.chapter}-BO‘LIM ·{" "}
            {chapters.find((c) => c.id === lesson.chapter)?.title.toUpperCase()}
          </div>
          <div className="lesson-title-row">
            <h1>{lesson.title}</h1>
            {titleAudioUrls.length ? <LessonAudioButton audioUrls={titleAudioUrls} title={lesson.title} /> : null}
          </div>
        </div>
      </div>
      <div className="reader-layout">
        <section>
          {lesson.status === "verified" ? (
            <>
              {lesson.duas?.length ? (
                <DuaCards duas={lesson.duas} />
              ) : (
                <>
              <div className="lesson-explanation">
                <h2>Kitobdan izoh</h2>
                <FormattedExplanation text={lesson.explanation ?? ""} />
              </div>
              <div
                dir="rtl"
                className={`arabic-grid zoom-${state.zoom} ${state.spacious ? "spacious" : ""} ${lesson.id === "alphabet" ? "arabic-grid--alphabet" : ""} ${lesson.id === "suralar-boshlanishi" ? "arabic-grid--muqaddima" : ""}`}
              >
                {lesson.examples.map((text, i) => {
                  const displayedText = editedExamples[i] ?? text;
                  return (
                  <Fragment key={i}>
                    <ArabicExample
                      text={displayedText}
                      selected={selected === displayedText}
                      playing={playingExampleIndex === i}
                      audioUrl={lesson.exampleAudioUrls?.[i]}
                      zoom={state.zoom}
                      visual={lesson.id === "alphabet" ? ALPHABET_VISUALS[text] : undefined}
                      onSelect={() => {
                        setSelected(displayedText);
                        setSent(false);
                        playExampleAudio(lesson.exampleAudioUrls?.[i], i);
                      }}
                      onSave={import.meta.env.DEV ? async (value) => {
                        const response = await fetch("/__dev/lesson-example", {
                          method: "POST",
                          headers: { "content-type": "application/json" },
                          body: JSON.stringify({ lessonId: lesson.id, exampleIndex: i, value }),
                        });
                        const result = (await response.json()) as { error?: string };
                        if (!response.ok) throw new Error(result.error ?? "Saqlab bo‘lmadi.");
                        setEditedExamples((current) => ({ ...current, [i]: value }));
                        setSelected(value);
                        setSent(false);
                      } : undefined}
                    />
                    {lesson.exampleDividers?.includes(i + 1) ? (
                      <hr className="arabic-grid-divider" />
                    ) : null}
                  </Fragment>
                  );
                })}
              </div>
              {lesson.pronunciationPractice?.length ? (
                <PronunciationPractice
                  pairs={lesson.pronunciationPractice}
                  selectedWord={selected}
                  onSelectWord={(text) => {
                    setSelected(text);
                    setSent(false);
                  }}
                />
              ) : null}
                </>
              )}
              <div className="lesson-bottom">
                <Button
                  onClick={() => state.complete(id)}
                  variant={state.completed.includes(id) ? "secondary" : "default"}
                >
                  <TickCircle />
                  {state.completed.includes(id) ? "Tugallangan" : "Tugatish"}
                </Button>
              </div>
            </>
          ) : (
            <div className="empty-state review-empty">
              <InfoCircle size={32} />
              <h2>Tahririy tekshiruvda</h2>
              <p>Bu sahifadagi matn va arabcha misollar hali asl kitob bilan tekshirilmoqda.</p>
              <small>{lesson.page}-sahifa · Noaniq matn nashr etilmagan</small>
            </div>
          )}
          <div className="lesson-navigation">
            {previous ? (
              <Button asChild variant="outline">
                <Link to="/lessons/$lessonId" params={{ lessonId: previous.id }}>
                  <ArrowLeft /> Oldingi
                </Link>
              </Button>
            ) : (
              <span />
            )}
            {next && (
              state.completed.includes(id) ? (
                <Button asChild variant="outline">
                  <Link to="/lessons/$lessonId" params={{ lessonId: next.id }}>
                    Keyingi <ArrowRight />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" disabled>
                  Keyingi <ArrowRight />
                </Button>
              )
            )}
          </div>
        </section>
        <aside>
          {/* 1. Video darslar (faqat video mavjud bo'lganda ko'rinadi) */}
          {lessonVideos.length > 0 && (
            <section className="lesson-side-section lesson-side-section--video">
              <div className="side-title-row">
                <Youtube size={17} className="text-red-500" />
                <h3>Video darslik</h3>
              </div>
              <div className="video-list">
                {lessonVideos.map((vid, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="video-list-item"
                    onClick={() => setSelectedVideo(vid)}
                  >
                    <div className="video-item-play">
                      <Play size={11} fill="currentColor" />
                    </div>
                    <div className="video-item-text">
                      <h4>{vid.title}</h4>
                      <span>YouTube</span>
                    </div>
                    <Export size={12} className="video-item-arrow" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 2. Dars bo'yicha test */}
          <section className="lesson-side-section lesson-side-section--test">
            <div className="side-title-row">
              <Task size={17} className="text-teal-600" />
              <h3>Dars bo‘yicha test</h3>
            </div>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link to="/tests" search={{ lessonId: lesson.id }}>
                Testlar <ArrowRight size={14} />
              </Link>
            </Button>
          </section>

          {/* 3. Xatoliklar / Tuzatish */}
          <section className="lesson-side-section">
            <div className="side-title-row">
              <Flag size={17} className="text-orange-500" />
              <h3>Tuzatish</h3>
            </div>
            {selected && (
              <div className="selected-preview" dir="rtl" lang="ar">
                {selected}
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={!selected}
              onClick={() => {
                setExplanation("");
                setModal(true);
              }}
            >
              <Flag size={13} /> Bildirish
            </Button>
            {sent && <p className="feedback-success">Email xati tayyorlandi. Uni emailingizdan yuboring.</p>}
          </section>
        </aside>
      </div>
      <Dialog open={modal} onOpenChange={setModal}>
        <DialogContent
          className={`correction-dialog ${state.theme === "dark" ? "correction-dialog--dark" : ""}`}
        >
          <div className="correction-dialog-header">
            <DialogTitle>Xatoni bildirish</DialogTitle>
            <DialogDescription>Tanlangan matn va izoh email xatiga qo‘shiladi. Xatni emailingizdan yuboring.</DialogDescription>
            {false && <DialogDescription>
              Izoh asl dars matnini o‘zgartirmaydi. Yuborish xizmati hali ulanmagan.
            </DialogDescription>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selected) return;
              state.report({
                id: crypto.randomUUID(),
                lessonId: id,
                original: selected,
                proposed: "",
                explanation: explanation.trim(),
                status: "Pending",
              });
              const subject = `Dars bo‘yicha tuzatish: ${lesson.title}`;
              const body = [
                `Dars: ${lesson.title}`,
                `Tanlangan matn: ${selected}`,
                "",
                "Izoh:",
                explanation.trim(),
              ].join("\n");
              window.location.href = `mailto:sirlitelegram@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              setSent(true);
              setModal(false);
            }}
            className="correction-form"
          >
            <div className="correction-field">
              <span className="correction-label">Asl matn</span>
              <div className="original-text" dir="rtl" lang="ar">
                {selected}
              </div>
            </div>
            <div className="correction-field">
              <label htmlFor="explanation">Izoh yoki shikoyat</label>
              <textarea
                id="explanation"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                required
                placeholder="Xato yoki taklifingizni yozing..."
              />
            </div>
            <Button type="submit">
              Yuborish <Export />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selectedVideo} onOpenChange={(open) => !open && setSelectedVideo(null)}>
        <DialogContent className="video-dialog">
          <div className="video-dialog-header">
            <DialogTitle className="flex items-center gap-2">
              <Youtube className="text-red-600" size={20} />
              {selectedVideo?.title}
            </DialogTitle>
            <DialogDescription>
              Muallimi Soniy — {lesson.title}
            </DialogDescription>
          </div>
          {selectedVideo && (
            <div className="video-frame-container">
              <iframe
                src={selectedVideo.embedUrl}
                title={selectedVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="video-iframe"
              />
            </div>
          )}
          <div className="video-dialog-footer">
            {selectedVideo && (
              <Button asChild variant="outline" size="sm">
                <a href={selectedVideo.watchUrl} target="_blank" rel="noopener noreferrer">
                  <Export size={13} /> YouTube
                </a>
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setSelectedVideo(null)}>
              Yopish
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
type AlphabetTestMode = "audio-to-text" | "text-to-audio";
type AlphabetTestPair = { text: string; audioUrl: string };
type AlphabetTestQuestion = {
  pair: AlphabetTestPair;
  options: AlphabetTestPair[];
  correctIndex: number;
};

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

export function TestsPage({ lessonId }: { lessonId: string | undefined }) {
  const state = useLearning();
  const navigate = useNavigate();
  const eligibleLessons = lessons.filter(
    (lesson) => lesson.chapter === 1 && lesson.id !== "harakatlar" && lesson.exampleAudioUrls?.some(Boolean),
  );
  const selectedLesson = eligibleLessons.find((lesson) => lesson.id === lessonId);
  const [mode, setMode] = useState<AlphabetTestMode | null>(null);
  const [questionsForRun, setQuestionsForRun] = useState<AlphabetTestQuestion[]>([]);
  const [answersForRun, setAnswersForRun] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const quizRef = useRef<HTMLElement>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const currentQuestion = questionsForRun[questionIndex];

  function clearAdvanceTimer() {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }

  function haltSharedAudio() {
    const audio = currentAudioRef.current ?? getSharedAudio();
    currentAudioRef.current = audio;
    audio.onended = null;
    stopActiveAudio();
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // currentTime can throw before the element has metadata.
    }
    audio.src = "";
    audio.removeAttribute("src");
    audio.load();
  }

  function stopTestAudio() {
    haltSharedAudio();
    setPlayingId(null);
  }

  function playOptionAudio(url: string, optionId: number) {
    const previous = currentAudioRef.current;
    if (previous) {
      previous.onended = null;
      previous.pause();
      try {
        previous.currentTime = 0;
      } catch {
        // Ignore a reset that happens before the previous clip has loaded.
      }
      previous.src = "";
      previous.removeAttribute("src");
      previous.load();
    }

    const audio = getSharedAudio();
    currentAudioRef.current = audio;
    setPlayingId(optionId);
    audio.onended = () => {
      setPlayingId((current) => (current === optionId ? null : current));
    };
    void resolvePlayableAudioUrl(url)
      .then((playableUrl) => {
        if (currentAudioRef.current !== audio) return;
        audio.src = playableUrl;
        return playExclusive(audio);
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        setPlayingId((current) => (current === optionId ? null : current));
      });
  }

  useEffect(() => () => {
    clearAdvanceTimer();
    haltSharedAudio();
  }, []);

  useEffect(() => {
    haltSharedAudio();
    setPlayingId(null);
  }, [questionIndex, mode, finished, lessonId]);

  function exitTest() {
    clearAdvanceTimer();
    stopTestAudio();
    setMode(null);
    setQuestionsForRun([]);
    setAnswersForRun([]);
    setQuestionIndex(0);
    setChoice(null);
    setRevealed(false);
    setFinished(false);
    void navigate({ to: "/tests", search: { lessonId: undefined } });
  }

  useEffect(() => {
    const sessionOpen = Boolean(mode && questionsForRun.length && !finished);
    document.body.classList.toggle("test-session-active", sessionOpen);
    return () => document.body.classList.remove("test-session-active");
  }, [mode, questionsForRun.length, finished]);

  useEffect(() => {
    if (!mode || !questionsForRun.length || finished) return;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    quizRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMode(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = priorOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mode, questionsForRun.length, finished]);

  function beginTest(nextMode: AlphabetTestMode) {
    if (!selectedLesson) return;
    clearAdvanceTimer();
    stopTestAudio();
    const pairs = selectedLesson.examples.flatMap((text, index) => {
      const audioUrl = selectedLesson.exampleAudioUrls?.[index];
      return audioUrl ? [{ text, audioUrl }] : [];
    });
    if (!pairs.length) return;
    const shuffledPairs = shuffled(pairs);
    const questionCount = Math.min(10, pairs.length);
    const generated = Array.from({ length: questionCount }, (_, index) => {
      const pair = shuffledPairs[index % shuffledPairs.length]!;
      const options = shuffled(pairs).slice(0, Math.min(4, pairs.length));
      if (!options.some((option) => option.audioUrl === pair.audioUrl)) options[0] = pair;
      const shuffledOptions = shuffled(options);
      return {
        pair,
        options: shuffledOptions,
        correctIndex: shuffledOptions.findIndex((option) => option.audioUrl === pair.audioUrl),
      };
    });
    setQuestionsForRun(generated);
    setAnswersForRun(Array(generated.length).fill(0));
    setQuestionIndex(0);
    setChoice(null);
    setRevealed(false);
    setFinished(false);
    setMode(nextMode);
  }

  function selectAnswer(index: number) {
    if (revealed || !currentQuestion) return;
    if (mode === "audio-to-text") {
      setChoice(index);
      setRevealed(true); // javob darhol ko'rsatiladi (yashil/qizil)
      clearAdvanceTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        setAnswersForRun((prev) => {
          const updated = [...prev];
          updated[questionIndex] = index === currentQuestion.correctIndex ? 1 : 0;
          return updated;
        });
        if (questionIndex + 1 >= questionsForRun.length) {
          state.finishTest();
          setFinished(true);
        } else {
          setQuestionIndex((q) => q + 1);
          setChoice(null);
          setRevealed(false);
        }
      }, 800);
    } else {
      // text-to-audio: eshitish va tanlash, tekshirish EMAS
      setChoice(index);
      const audioUrl = currentQuestion.options[index]?.audioUrl;
      if (audioUrl) playOptionAudio(audioUrl, index);
    }
  }

  function handleNext() {
    if (!currentQuestion) return;
    if (mode === "audio-to-text") return; // audio-to-text avtomatik o'tadi
    stopTestAudio();
    if (!revealed) {
      // 1-bosim: natijani ko'rsatish
      setRevealed(true);
      setAnswersForRun((prev) => {
        const updated = [...prev];
        updated[questionIndex] = choice !== null && choice === currentQuestion.correctIndex ? 1 : 0;
        return updated;
      });
    } else {
      // 2-bosim: keyingi savolga o'tish
      const next = questionIndex + 1;
      setChoice(null);
      setRevealed(false);
      if (next >= questionsForRun.length) {
        state.finishTest();
        setFinished(true);
      } else {
        setQuestionIndex(next);
      }
    }
  }

  const score = answersForRun.reduce((sum, answer) => sum + answer, 0);
  const selectedPairsCount = selectedLesson
    ? selectedLesson.examples.filter((_, i) => selectedLesson.exampleAudioUrls?.[i]).length
    : 0;
  const selectedQuestionCount = Math.min(10, selectedPairsCount);
  return (
    <main className="page tests-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">BILIMINGIZNI MUSTAHKAMLANG</div>
          <h1>Testlar</h1>
        </div>
      </div>

      {!selectedLesson ? (
        <>
          <div className="section-heading"><h2>Alifbo darslari</h2></div>
          <div className="course-grid test-course-grid" dir="rtl">
            {eligibleLessons.map((lesson) => {
              const card = CHAPTER1_LETTER_CARDS[lesson.id];
              const letter = card?.letter ?? lesson.examples[0] ?? "ا";
              const visual = card ?? ALPHABET_VISUALS[letter];
              const pairsCount = lesson.examples.filter((_, i) => lesson.exampleAudioUrls?.[i]).length;
              return (
                <article className="course-card test-lesson-card" key={lesson.id} dir="ltr">
                  <div
                    className="test-letter-box"
                    style={visual ? ({ "--alpha-tint": visual.tint, color: visual.color } as CSSProperties) : undefined}
                    lang="ar"
                    dir="rtl"
                  >
                    {letter}
                  </div>
                  <h3>{lesson.title}</h3>
                  <p>{pairsCount} ta audio va matn</p>
                  <Button asChild variant="outline" className="test-select-button">
                    <Link to="/tests" search={{ lessonId: lesson.id }} aria-label="Tanlangan dars testini ochish">
                      Boshlash <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </Button>
                </article>
              );
            })}
          </div>
        </>
      ) : finished ? (
        <section className="result-panel">
          <span className="result-icon"><Cup size={40} /></span>
          <div className="eyebrow">TEST YAKUNLANDI · {selectedLesson.title}</div>
          <h2>{score} / {questionsForRun.length}</h2>
          <p>{score === questionsForRun.length ? "Ajoyib! Barcha javoblar to‘g‘ri." : "Yaxshi urinish! Yana bir bor sinab ko‘ring."}</p>
          <div className="result-actions">
            <Button onClick={() => beginTest(mode ?? "audio-to-text")}>Qayta <ArrowRight /></Button>
            <Button asChild variant="outline"><Link to="/tests" search={{ lessonId: undefined }}>Darslar</Link></Button>
          </div>
        </section>
      ) : mode && currentQuestion ? (
        <section className="quiz-panel alphabet-quiz-panel" ref={quizRef} role="dialog" aria-modal="true" tabIndex={-1}>
          <div className="quiz-top">
            <span>{questionIndex + 1} / {questionsForRun.length} SAVOL · {selectedLesson.title}</span>
            <Button size="sm" variant="outline" className="quiz-exit-button" aria-label="Testdan chiqish" onClick={exitTest}>
              <ArrowLeft size={16} /> Chiqish
            </Button>
          </div>
          <div className="progress-track"><div style={{ width: `${(questionIndex / questionsForRun.length) * 100}%` }} /></div>
          <div className="quiz-content">
            <h2>{mode === "audio-to-text" ? "Tinglang va mos matnni tanlang" : "Matnni tinglab, mos audio yozuvni tanlang"}</h2>
            {mode === "audio-to-text" ? (
              <div className="test-question-slot"><AudioCard audioUrl={currentQuestion.pair.audioUrl} label="Savol audiosi" /></div>
            ) : (
              <div className="test-question-slot"><TextCard text={currentQuestion.pair.text} label="Savol matni" /></div>
            )}
            <div className="quiz-options test-card-grid">
              {currentQuestion.options.map((option, index) => (
                mode === "audio-to-text" ? (
                  <TextCard key={`${option.audioUrl}-${index}`} text={option.text} label={`Matn ${index + 1}`} onSelect={() => selectAnswer(index)} disabled={revealed} state={revealed ? index === currentQuestion.correctIndex ? "correct" : choice === index ? "incorrect" : undefined : choice === index ? "chosen" : undefined} />
                ) : (
                  <AudioCard key={`${option.audioUrl}-${index}`} audioUrl={option.audioUrl} label={`Audio ${index + 1}`} onSelect={() => selectAnswer(index)} disabled={revealed} playing={playingId === index} state={revealed ? index === currentQuestion.correctIndex ? "correct" : choice === index ? "incorrect" : undefined : choice === index ? "chosen" : undefined} />
                )
              ))}
            </div>
          </div>
          {mode === "text-to-audio" && (
            <div className="alphabet-test-confirm">
              <Button type="button" onClick={handleNext}>Keyingi <ArrowRight /></Button>
            </div>
          )}
        </section>
      ) : (
        <section className="alphabet-test-setup">
          <Button variant="ghost" asChild><Link to="/tests" search={{ lessonId: undefined }}><ArrowLeft /> Orqaga</Link></Button>
          <div className="test-feature">
            <span className="test-feature-icon"><Task size={35} /></span>
            <div><span className="eyebrow">ALIFBO TESTI</span><h2>{selectedLesson.title}</h2><p>Test turini tanlang. Har bir urinishda savollar va javoblar yangidan aralashtiriladi.</p><span className="test-meta">{selectedQuestionCount} ta savol · {selectedPairsCount} ta audio va matn</span></div>
          </div>
          <div className="alphabet-test-modes">
            <div role="button" tabIndex={0} className={`alphabet-test-mode ${mode === "audio-to-text" ? "selected" : ""}`} aria-pressed={mode === "audio-to-text"} onClick={() => setMode("audio-to-text")} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setMode("audio-to-text"); }}>
              <div className="test-content-card test-audio-card test-mode-preview" aria-hidden="true">
                <Play size={34} className="test-audio-icon" />
              </div>
              <strong>Audio beriladi</strong><span>Mos arabcha matnni toping</span>
            </div>
            <div role="button" tabIndex={0} className={`alphabet-test-mode ${mode === "text-to-audio" ? "selected" : ""}`} aria-pressed={mode === "text-to-audio"} onClick={() => setMode("text-to-audio")} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setMode("text-to-audio"); }}>
              <div className="test-mode-preview-wrap" aria-hidden="true">
                <TextCard text={selectedLesson.examples[0] ?? ""} label="Matn namunasi" />
              </div>
              <strong>Matn beriladi</strong><span>Mos audio yozuvni toping</span>
            </div>
          </div>
          <div className="alphabet-test-confirm">
            <Button size="lg" disabled={!mode} onClick={() => mode && beginTest(mode)}>Boshlash <ArrowRight /></Button>
          </div>
        </section>
      )}
    </main>
  );
}

type CardState = "chosen" | "correct" | "incorrect" | undefined;

function TextCard({ text, label, state, onSelect, disabled = false }: { text: string; label: string; state?: CardState; onSelect?: () => void; disabled?: boolean }) {
  const fontSize = text.length > 12 ? "clamp(22px, 3.5vw, 38px)" : text.length > 6 ? "clamp(28px, 4vw, 44px)" : "clamp(34px, 5vw, 54px)";
  return (
    <div role={onSelect ? "button" : undefined} tabIndex={onSelect && !disabled ? 0 : undefined} aria-label={label} aria-pressed={onSelect ? state === "chosen" : undefined} aria-disabled={disabled || undefined}
      onClick={() => !disabled && onSelect?.()} onKeyDown={(event) => { if (!disabled && onSelect && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onSelect(); } }}
      className={`test-content-card test-text-card ${state ? `is-${state}` : ""}`}>
      <span className="test-text-value" lang="ar" dir="rtl" style={{ fontSize }}>{text}</span>
    </div>
  );
}

function AudioCard({ audioUrl, label, state, onSelect, disabled = false, playing = false }: { audioUrl: string; label: string; state?: CardState; onSelect?: () => void; disabled?: boolean; playing?: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [localPlaying, setLocalPlaying] = useState(false);
  useEffect(() => () => {
    audioRef.current?.pause();
    releaseAudio(audioRef.current);
  }, []);
  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setLocalPlaying(false);
      return;
    }
    try {
      audio.src = await resolvePlayableAudioUrl(audioUrl);
      await playExclusive(audio);
      setLocalPlaying(true);
    } catch (error) {
      if (!isAbortError(error)) setLocalPlaying(false);
    }
  }
  const isPlaying = onSelect ? playing : localPlaying;
  return (
    <div role="button" tabIndex={disabled ? -1 : 0} aria-label={`${label}: audioni ijro etish`} aria-pressed={state === "chosen"} aria-disabled={disabled || undefined}
      onClick={() => { if (disabled) return; if (onSelect) { onSelect(); return; } void togglePlayback(); }}
      onKeyDown={(event) => { if (!disabled && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); if (onSelect) { onSelect(); return; } void togglePlayback(); } }}
      className={`test-content-card test-audio-card ${state ? `is-${state}` : ""}`}>
      {onSelect ? null : <audio hidden ref={audioRef} preload="none" onEnded={() => setLocalPlaying(false)} onPause={() => setLocalPlaying(false)} />}
      <Play size={46} className="test-audio-icon" aria-hidden="true" />
      {isPlaying ? <span className="sr-only">Audio ijro etilmoqda</span> : null}
    </div>
  );
}

function LegacyTestsPage() {
  const state = useLearning();
  const [active, setActive] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const quizRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!active || finished) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    quizRef.current?.focus();
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(false);
      if (event.key !== "Tab") return;
      const controls =
        quizRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
      const first = controls?.[0];
      const last = controls?.[controls.length - 1];
      if (!first || !last) return;
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === quizRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [active, finished]);
  const question = questions[answers.length];
  function start() {
    setAnswers([]);
    setChosen(null);
    setRevealed(false);
    setFinished(false);
    setActive(true);
  }
  function advance() {
    if (chosen === null) return;
    const updated = [...answers, chosen];
    setAnswers(updated);
    setChosen(null);
    setRevealed(false);
    if (updated.length === questions.length) {
      state.finishTest();
      setFinished(true);
    }
  }
  return (
    <main className="page tests-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">BILIMINGIZNI MUSTAHKAMLANG</div>
          <h1>Testlar</h1>
          <p>O‘rganganlaringizni sinang, natijangizni kuzating.</p>
        </div>
        <span className="count-label">
          <Cup size={17} /> Har bir urinish — tajriba
        </span>
      </div>
      {!active ? (
        <>
          <section className="test-feature">
            <span className="test-feature-icon">
              <Task size={35} />
            </span>
            <div>
              <span className="eyebrow">ARAB ALIFBOSI VA HARAKATLAR</span>
              <h2>Harflarni taniysizmi?</h2>
              <p>Kitobning dastlabki sahifalari asosidagi bilim sinovi.</p>
              <span className="test-meta">{questions.length} ta savol</span>
            </div>
            <Button size="lg" onClick={start}>
              Testni boshlash <ArrowRight />
            </Button>
          </section>
          <div className="section-heading">
            <h2>Mavzular bo‘yicha testlar</h2>
          </div>
          <div className="course-grid test-course-grid">
            {chapters.map((c, i) => (
              <article className="course-card" key={c.id}>
                <span className={`letter-tile ${c.tone}`} lang="ar">
                  {c.symbol}
                </span>
                <h3>{c.title}</h3>
                <p>{i === 0 ? "5 ta tekshirilgan savol" : "Savollar tahririy tekshiruvda"}</p>
                <Button variant={i === 0 ? "outline" : "ghost"} disabled={i !== 0} onClick={start}>
                  {i === 0 ? "Boshlash" : "Tekshiruvda"} {i === 0 && <ArrowRight />}
                </Button>
              </article>
            ))}
          </div>
        </>
      ) : finished ? (
        <section className="result-panel">
          <span className="result-icon">
            <Cup size={40} />
          </span>
          <div className="eyebrow">TEST YAKUNLANDI</div>
          <h2>
            {scoreAnswers(answers)} / {questions.length}
          </h2>
          <p>
            {scoreAnswers(answers) === questions.length
              ? "Ajoyib! Barcha javoblar to‘g‘ri."
              : "Yaxshi urinish! Darsni takrorlab, yana sinab ko‘ring."}
          </p>
          <div className="result-actions">
            <Button onClick={start}>
              Qayta ishlash <ArrowRight />
            </Button>
            <Button variant="outline" onClick={() => setActive(false)}>
              Testlarga qaytish
            </Button>
          </div>
        </section>
      ) : question ? (
        <section
          className="quiz-panel"
          ref={quizRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-question"
          tabIndex={-1}
        >
          <div className="quiz-top">
            <span>
              {answers.length + 1} / {questions.length} SAVOL
            </span>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Testni yopish"
              onClick={() => setActive(false)}
            >
              <CloseCircle />
            </Button>
          </div>
          <div className="progress-track">
            <div style={{ width: `${(answers.length / questions.length) * 100}%` }} />
          </div>
          <div className="quiz-content">
            <h2 id="quiz-question">{question.prompt}</h2>
            <div className="quiz-options">
              {question.options.map((option, i) => (
                <Button
                  key={i}
                  variant="outline"
                  disabled={revealed}
                  className={
                    "quiz-option " +
                    (chosen === i ? "chosen " : "") +
                    (revealed && i === question.answer
                      ? "correct"
                      : revealed && i === chosen
                        ? "incorrect"
                        : "")
                  }
                  onClick={() => setChosen(i)}
                  lang="ar"
                  dir="rtl"
                >
                  {option}
                </Button>
              ))}
            </div>
            <Button
              disabled={chosen === null}
              onClick={() => (revealed ? advance() : setRevealed(true))}
            >
              {revealed
                ? answers.length === questions.length - 1
                  ? "Natijani ko‘rish"
                  : "Keyingi savol"
                : "Tekshirish"}
            </Button>
          </div>
        </section>
      ) : null}
    </main>
  );
}

function LessonAudioButton({ audioUrls, title }: { audioUrls: string[]; title: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const shouldContinuePlaylistRef = useRef(false);
  const audioUrl = audioUrls[trackIndex] ?? audioUrls[0]!;

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      releaseAudio(audioRef.current);
    };
  }, []);

  useEffect(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
    setIsStarting(false);
    setTrackIndex(0);
    shouldContinuePlaylistRef.current = false;
  }, [audioUrls]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !shouldContinuePlaylistRef.current) return;

    shouldContinuePlaylistRef.current = false;
    void resolvePlayableAudioUrl(audioUrl)
      .then((playableUrl) => {
        audio.src = playableUrl;
        return playExclusive(audio);
      })
      .catch(() => setIsPlaying(false));
  }, [audioUrl, trackIndex]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || isStarting) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    setIsStarting(true);
    try {
      audio.src = await resolvePlayableAudioUrl(audioUrl);
      await playExclusive(audio);
    } catch {
      setIsPlaying(false);
    } finally {
      setIsStarting(false);
    }
  };

  const playNextTrack = () => {
    const nextTrackIndex = trackIndex + 1;
    if (nextTrackIndex >= audioUrls.length) {
      setIsPlaying(false);
      setTrackIndex(0);
      return;
    }

    shouldContinuePlaylistRef.current = true;
    setTrackIndex(nextTrackIndex);
  };

  return (
    <>
      <audio
        ref={audioRef}
        hidden
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={playNextTrack}
        onError={() => setIsPlaying(false)}
      />
      <button
        className="lesson-title-audio-button"
        type="button"
        aria-label={`${title} audiosini ${isPlaying ? "to‘xtatish" : "ijro etish"}`}
        aria-pressed={isPlaying}
        onClick={() => void togglePlayback()}
      >
        {isPlaying ? <Pause size={18} strokeWidth={2.5} /> : <Play size={18} fill="currentColor" strokeWidth={2.5} />}
      </button>
    </>
  );
}
export function SettingsPage() {
  const state = useLearning();
  return (
    <main className="page settings-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">SIZGA MOS O‘QUV MUHITI</div>
          <h1>Sozlamalar</h1>
        </div>
      </div>
      <div className="settings-unified-card">
        <section className="settings-section settings-section--profile" id="profile">
          <div>
            <h2>Profil</h2>
          </div>
          <div className="settings-body">
            <label className="profile-name-field">Ismingiz
              <span className="profile-name-input-wrap">
                <input value={state.profileName} maxLength={40} placeholder="Ismingizni kiriting" onChange={(event) => state.setProfileName(event.target.value)} />
                <Edit2 size={16} className="profile-name-edit-icon" aria-hidden="true" />
              </span>
            </label>
          </div>
        </section>
        <section className="settings-section">
          <div>
            <h2>Mavzu</h2>
          </div>
          <div className="settings-body">
            <div className="setting-row">
              <div>
                <strong>Kun va tun rejimi</strong>
              </div>
              <DayNightToggle
                mode={state.theme === "dark" ? "night" : "day"}
                onChange={(mode) => state.setTheme(mode === "night" ? "dark" : "light")}
              />
            </div>
          </div>
        </section>
        <section className="settings-section">
          <div>
            <h2>Lotin matn o‘lchami</h2>
          </div>
          <div className="settings-body">
            <div className="setting-row">
              <label htmlFor="ui-scale">Matn o‘lchami</label>
              <div className="zoom-controls">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Lotin matnni kichraytirish"
                  disabled={state.uiScale <= MIN_UI_SCALE}
                  onClick={() => state.setUiScale(clampUiScale(state.uiScale - 1))}
                >
                  <Minus />
                </Button>
                <span>{uiScaleToPercent(state.uiScale)}%</span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Lotin matnni kattalashtirish"
                  disabled={state.uiScale >= MAX_UI_SCALE}
                  onClick={() => state.setUiScale(clampUiScale(state.uiScale + 1))}
                >
                  <Add />
                </Button>
              </div>
            </div>
          </div>
        </section>
        <section className="settings-section">
          <div>
            <h2>Arabcha matn</h2>
            <p>Harf o‘lchami va o‘qish ko‘rinishi</p>
          </div>
          <div className="settings-body">
            <div className="setting-row">
              <label htmlFor="font-size">Matn o‘lchami</label>
              <div className="zoom-controls">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Matnni kichraytirish"
                  disabled={state.zoom === 0}
                  onClick={() => state.setZoom(clampZoom(state.zoom - 1))}
                >
                  <Minus />
                </Button>
                <span>{80 + state.zoom * 20}%</span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Matnni kattalashtirish"
                  disabled={state.zoom === 4}
                  onClick={() => state.setZoom(clampZoom(state.zoom + 1))}
                >
                  <Add />
                </Button>
              </div>
            </div>
            <div className={`settings-arabic zoom-${state.zoom}`} lang="ar" dir="rtl">
              ا ب ت ث ج ح خ
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
