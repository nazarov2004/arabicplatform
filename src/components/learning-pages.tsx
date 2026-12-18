import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowLeft,
  Book,
  Check,
  TickCircle,
  ArrowRight2,
  Clock,
  Export,
  Flag,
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
  CloseCircle,
  Youtube,
  InfoCircle,
} from "iconsax-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useLearning } from "@/components/learning-provider";
import { PronunciationPractice } from "@/components/pronunciation-practice";
import { playExclusive, releaseAudio } from "@/lib/audio-playback";
import { chapters, lessons, questions, scoreAnswers, clampZoom } from "@/lib/learning-content";
import type { Dua } from "@/lib/learning-content";
import { clampUiScale, uiScaleToPercent, MAX_UI_SCALE, MIN_UI_SCALE } from "@/lib/learning-storage";
import bookImage from "@/assets/images/learning_book_1795327629037.jpg";
import arabicLearningImage from "@/assets/images/chapter-arabic-learning.png";
import harakatImage from "@/assets/images/chapter-harakatlar.png";
import duasImage from "@/assets/images/chapter-duas.png";

const chapterImages: Record<number, string> = {
  1: arabicLearningImage,
  2: harakatImage,
  4: duasImage,
};

// Lokal ishlab chiqishda darslar ochiq; productionda ketma-ket qulf ishlaydi.
const SEQUENTIAL_LESSON_ACCESS_ENABLED = !import.meta.env.DEV;
export function HomePage() {
  const state = useLearning();
  const fallbackLesson = lessons[0]!;
  const fallbackChapter = chapters[0]!;
  const activeRecentId = state.recent.find((id) => !state.completed.includes(id));
  const current =
    (activeRecentId ? lessons.find((l) => l.id === activeRecentId) : null) ??
    lessons.find((l) => !state.completed.includes(l.id)) ??
    fallbackLesson;
  const currentChapter = chapters.find((c) => c.id === current.chapter) ?? fallbackChapter;
  const currentExample = current.examples[0] ?? currentChapter.symbol;
  return (
    <main className="page dashboard">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ILM SARI BIR QADAM</div>
          <h1>
            Assalomu alaykum! <span className="greeting-dot">✦</span>
          </h1>
          <p>Arab tilini o‘rganish olamiga xush kelibsiz!</p>
        </div>
      </div>
      <section className="welcome-band">
        <img src={bookImage} alt="Ko‘k muqovali ochiq kitob" referrerPolicy="no-referrer" />
        <div className="welcome-copy">
          <span className="small-label">
            <MagicStar size={14} /> BILIM BILAN YUKSALING
          </span>
          <h2>
            Katta yo‘l kichik
            <br />
            qadamdan boshlanadi.
          </h2>
          <p>
            Har bir harf — yangi bilim.
            <br />
            Muallimi Soniy bilan arab yozuvini kashf eting.
          </p>
          <Button asChild size="lg">
            <Link to="/lessons/$lessonId" params={{ lessonId: current.id }}>
              {state.completed.length > 0 ? "O‘rganishni davom ettirish" : "Birinchi darsni boshlash"}{" "}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
      <div className="stats-grid">
        <Stat
          icon={Book}
          label="O‘rganilgan darslar"
          value={String(state.completed.length).padStart(2, "0")}
          detail="Har bir dars — yangi qadam"
          tone="blue"
        />
        <Stat
          icon={TrendUp}
          label="Umumiy natija"
          value={`${Math.round((state.completed.length / lessons.length) * 100)}%`}
          detail="Bilimingizni bosqichma-bosqich oshiring"
          tone="teal"
        />
        <Stat
          icon={Task}
          label="Bajarilgan testlar"
          value={String(state.completedTests).padStart(2, "0")}
          detail="O‘zingizni sinab ko‘ring"
          tone="coral"
        />
      </div>
      <div className="dashboard-columns">
        <section>
          <SectionHeading title="O‘rganishni davom ettiring" />
          <Link
            to="/lessons/$lessonId"
            params={{ lessonId: current.id }}
            className="continue-card"
          >
            <span
              className={`letter-tile ${currentChapter.tone}`}
              lang="ar"
              style={currentExample.length > 4 ? { fontSize: 22 } : undefined}
            >
              {currentExample}
            </span>
            <div className="min-w-0">
              <div className="eyebrow">
                0{currentChapter.id}-BO‘LIM · {currentChapter.title.toUpperCase()}
              </div>
              <h3>{current.title}</h3>
              <p>
                <Clock size={13} />{" "}
                {current.examples.length
                  ? `${current.examples.length} ta misol`
                  : `${current.page}-sahifa`}
              </p>
            </div>
            <span className="round-arrow">
              <ArrowRight size={19} />
            </span>
          </Link>
          <SectionHeading title="O‘quv bo‘limlari" link="Barchasini ko‘rish" />
          <div className="course-grid">
            {chapters.map((c, i) => (
              <Link to="/lessons" key={c.id} className="course-card">
                <div className="course-card-top">
                  <img className="chapter-art" src={chapterImages[c.id]} alt={`${c.title} rasmi`} />
                  <span className="chapter-number">0{i + 1}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.subtitle}</p>
                <div className="course-card-bottom">
                  <span>{lessons.filter((l) => l.chapter === c.id).length} ta dars</span>
                  <ArrowRight size={17} />
                </div>
              </Link>
            ))}
          </div>
        </section>
        <aside className="dashboard-aside">
          <section className="journey-panel">
            <div className="aside-heading">
              <h3>Sizning o‘quv yo‘lingiz</h3>
              <TrendUp size={17} />
            </div>
            <div className="progress-summary">
              <span>
                {state.completed.length}
                <small> / {lessons.length} dars</small>
              </span>
              <b>{Math.round((state.completed.length / lessons.length) * 100)}%</b>
            </div>
            <div className="progress-track">
              <div style={{ width: `${(state.completed.length / lessons.length) * 100}%` }} />
            </div>
            <div className="journey-list">
              {chapters.map((c, i) => (
                <div key={c.id}>
                  <span className={"journey-node " + (i === 0 ? "current" : "")}>
                    {i === 0 ? <Book size={14} /> : i + 1}
                  </span>
                  <span>
                    <strong>{c.title}</strong>
                    <small>{i === 0 ? "O‘rganishga tayyor" : "Keyingi bosqich"}</small>
                  </span>
                  {i === 0 && <span className="tiny-badge">Boshlash</span>}
                </div>
              ))}
            </div>
          </section>
          <section className="test-prompt">
            <span className="test-prompt-icon">
              <Cup size={23} />
            </span>
            <h3>Bilimingizni sinab ko‘ring</h3>
            <p>Harflarni qay darajada taniysiz?</p>
            <Button variant="outline" asChild>
              <Link to="/tests" search={{ lessonId: undefined }}>
                Testni boshlash <ArrowRight />
              </Link>
            </Button>
          </section>
          <section className="recent-section">
            <h3>So‘nggi ochilgan darslar</h3>
            {state.recent.length ? (
              state.recent.map((id) => {
                const l = lessons.find((x) => x.id === id);
                return (
                  <Link key={id} to="/lessons/$lessonId" params={{ lessonId: id }}>
                    <Book size={16} />
                    {l?.title}
                    <ArrowRight2 size={15} />
                  </Link>
                );
              })
            ) : (
              <div className="recent-empty">
                <Clock size={19} />
                <p>Birinchi darsingiz shu yerda paydo bo‘ladi.</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
function Stat({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof Book;
  label: string;
  value: string;
  detail: string;
  tone: string;
}) {
  return (
    <div className="stat">
      <span className={`stat-icon ${tone}`}>
        <Icon size={21} />
      </span>
      <div>
        <span className="stat-label">{label}</span>
        <div className="stat-value">{value}</div>
        <small>{detail}</small>
      </div>
    </div>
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
  const [chapter, setChapter] = useState(0);
  const filtered = lessons.filter(
    (l) =>
      (chapter === 0 || l.chapter === chapter) &&
      l.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">O‘QUV KUTUBXONASI</div>
          <h1>Darslar</h1>
          <p>Harfdan ravon o‘qishgacha — qadamma-qadam.</p>
        </div>
        <div className="count-label">
          <Book size={17} /> {lessons.length} ta dars
        </div>
      </div>
      <div className="catalog-toolbar">
        <div className="filter-tabs">
          <Button variant={chapter === 0 ? "default" : "ghost"} onClick={() => setChapter(0)}>
            Barchasi
          </Button>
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
      {chapters
        .filter((c) => chapter === 0 || c.id === chapter)
        .map((c) => {
          const list = filtered.filter((l) => l.chapter === c.id);
          return list.length ? (
            <section className="catalog-section" key={c.id}>
              <div className="section-heading">
                <h2>
                  <span className={`chapter-icon ${c.tone}`}>
                    {String(chapters.findIndex((item) => item.id === c.id) + 1).padStart(2, "0")}
                  </span>
                  {c.title}
                </h2>
                <span>{list.length} ta dars</span>
              </div>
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
  onSelect,
  onSave,
}: {
  text: string;
  selected: boolean;
  playing: boolean;
  audioUrl: string | undefined;
  zoom: number;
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
      className={"arabic-example " + (selected ? "selected" : "")}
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
      <span ref={textRef} style={{ fontSize }}>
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
    const audio = new Audio(audioUrl);
    exampleAudioRef.current = audio;
    setPlayingExampleIndex(exampleIndex);
    audio.addEventListener("ended", () => setPlayingExampleIndex(null), { once: true });
    audio.addEventListener("pause", () => setPlayingExampleIndex(null), { once: true });
    audio.addEventListener("error", () => setPlayingExampleIndex(null), { once: true });
    void playExclusive(audio).catch(() => setPlayingExampleIndex(null));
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
                className={`arabic-grid zoom-${state.zoom} ${state.spacious ? "spacious" : ""} ${lesson.id === "suralar-boshlanishi" ? "arabic-grid--muqaddima" : ""}`}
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
                  {state.completed.includes(id) ? "Dars tugallangan" : "Darsni tugatish"}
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
                  <ArrowLeft /> Oldingi dars
                </Link>
              </Button>
            ) : (
              <span />
            )}
            {next && (
              state.completed.includes(id) ? (
                <Button asChild variant="outline">
                  <Link to="/lessons/$lessonId" params={{ lessonId: next.id }}>
                    Keyingi dars <ArrowRight />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" disabled>
                  Keyingi dars <ArrowRight />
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
            <p>O‘rganganlaringizni test orqali sinab ko‘ring.</p>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link to="/tests" search={{ lessonId: lesson.id }}>
                Testlarga o‘tish <ArrowRight size={14} />
              </Link>
            </Button>
          </section>

          {/* 3. Xatoliklar / Tuzatish */}
          <section className="lesson-side-section">
            <div className="side-title-row">
              <Flag size={17} className="text-orange-500" />
              <h3>Tuzatish</h3>
            </div>
            <p>{selected ? "Tanlangan misol bo‘yicha izoh" : "Misol tanlab, xato bildiring"}</p>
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
              <Flag size={13} /> Xatoni bildirish
            </Button>
            {sent && <p className="feedback-success">Email xati tayyorlandi. Uni emailingizdan yuboring.</p>}
            <small>Tanlangan matn va izoh email xatiga qo‘shiladi.</small>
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
              Emailda davom etish <Export />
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
                  <Export size={13} /> YouTube'da ko‘rish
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
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const quizRef = useRef<HTMLElement>(null);
  const currentQuestion = questionsForRun[answersForRun.length];

  function exitTest() {
    setMode(null);
    setQuestionsForRun([]);
    setAnswersForRun([]);
    setChoice(null);
    setChecked(false);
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
    const pairs = selectedLesson.examples.flatMap((text, index) => {
      const audioUrl = selectedLesson.exampleAudioUrls?.[index];
      return audioUrl ? [{ text, audioUrl }] : [];
    });
    if (!pairs.length) return;
    const shuffledPairs = shuffled(pairs);
    const generated = Array.from({ length: 10 }, (_, index) => {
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
    setAnswersForRun([]);
    setChoice(null);
    setChecked(false);
    setFinished(false);
    setMode(nextMode);
  }

  function nextQuestion() {
    if (choice === null || !currentQuestion) return;
    const updated = [...answersForRun, choice === currentQuestion.correctIndex ? 1 : 0];
    setAnswersForRun(updated);
    setChoice(null);
    setChecked(false);
    if (updated.length === questionsForRun.length) {
      state.finishTest();
      setFinished(true);
    }
  }

  const score = answersForRun.reduce((sum, answer) => sum + answer, 0);
  return (
    <main className="page tests-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">BILIMINGIZNI MUSTAHKAMLANG</div>
          <h1>Testlar</h1>
          <p>Alifbo darsini tanlang va har safar yangi test ishlang.</p>
        </div>
        <span className="count-label"><Cup size={17} /> Har bir testda 10 ta savol</span>
      </div>

      {!selectedLesson ? (
        <>
          <div className="section-heading"><h2>Alifbo darslari</h2></div>
          <div className="course-grid test-course-grid">
            {eligibleLessons.map((lesson) => (
              <article className="course-card" key={lesson.id}>
                <span className="letter-tile gold" lang="ar" dir="rtl">{lesson.examples[0] ?? "ا"}</span>
                <h3>{lesson.title}</h3>
                <p>{lesson.examples.filter((_, i) => lesson.exampleAudioUrls?.[i]).length} ta audio va matn</p>
                <Button asChild variant="outline" className="test-select-button">
                  <Link to="/tests" search={{ lessonId: lesson.id }} aria-label="Tanlangan dars testini ochish">
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </>
      ) : finished ? (
        <section className="result-panel">
          <span className="result-icon"><Cup size={40} /></span>
          <div className="eyebrow">TEST YAKUNLANDI · {selectedLesson.title}</div>
          <h2>{score} / {questionsForRun.length}</h2>
          <p>{score === questionsForRun.length ? "Ajoyib! Barcha javoblar to‘g‘ri." : "Yaxshi urinish! Yana bir bor sinab ko‘ring."}</p>
          <div className="result-actions">
            <Button onClick={() => beginTest(mode ?? "audio-to-text")}>Yangi test <ArrowRight /></Button>
            <Button asChild variant="outline"><Link to="/tests" search={{ lessonId: undefined }}>Darslarga qaytish</Link></Button>
          </div>
        </section>
      ) : mode && currentQuestion ? (
        <section className="quiz-panel alphabet-quiz-panel" ref={quizRef} role="dialog" aria-modal="true" tabIndex={-1}>
          <div className="quiz-top">
            <span>{answersForRun.length + 1} / 10 SAVOL · {selectedLesson.title}</span>
            <Button size="sm" variant="outline" className="quiz-exit-button" aria-label="Testdan chiqish" onClick={exitTest}>
              <ArrowLeft size={16} /> Testdan chiqish
            </Button>
          </div>
          <div className="progress-track"><div style={{ width: `${(answersForRun.length / 10) * 100}%` }} /></div>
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
                  <TextCard key={`${option.audioUrl}-${index}`} text={option.text} label={`Matn ${index + 1}`} onSelect={() => !checked && setChoice(index)} disabled={checked} state={checked && index === currentQuestion.correctIndex ? "correct" : checked && choice === index ? "incorrect" : choice === index ? "chosen" : undefined} />
                ) : (
                  <AudioCard key={`${option.audioUrl}-${index}`} audioUrl={option.audioUrl} label={`Audio ${index + 1}`} onSelect={() => !checked && setChoice(index)} disabled={checked} state={checked && index === currentQuestion.correctIndex ? "correct" : checked && choice === index ? "incorrect" : choice === index ? "chosen" : undefined} />
                )
              ))}
            </div>
            <Button disabled={choice === null} onClick={() => checked ? nextQuestion() : setChecked(true)}>
              {checked ? answersForRun.length === 9 ? "Natijani ko‘rish" : "Keyingi savol" : "Tekshirish"}
            </Button>
          </div>
        </section>
      ) : (
        <section className="alphabet-test-setup">
          <Button variant="ghost" asChild><Link to="/tests" search={{ lessonId: undefined }}><ArrowLeft /> Darslar ro‘yxati</Link></Button>
          <div className="test-feature">
            <span className="test-feature-icon"><Task size={35} /></span>
            <div><span className="eyebrow">ALIFBO TESTI</span><h2>{selectedLesson.title}</h2><p>Test turini tanlang. Har bir urinishda savollar va javoblar yangidan aralashtiriladi.</p><span className="test-meta">10 ta savol · {selectedLesson.examples.filter((_, i) => selectedLesson.exampleAudioUrls?.[i]).length} ta audio va matn</span></div>
          </div>
          <div className="alphabet-test-modes">
            <div role="button" tabIndex={0} className={`alphabet-test-mode ${mode === "audio-to-text" ? "selected" : ""}`} aria-pressed={mode === "audio-to-text"} onClick={() => setMode("audio-to-text")} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setMode("audio-to-text"); }}>
              <AudioCard audioUrl={selectedLesson.exampleAudioUrls?.find(Boolean) ?? ""} label="Audio namunasi" />
              <strong>Audio beriladi</strong><span>Mos arabcha matnni toping</span>
            </div>
            <div role="button" tabIndex={0} className={`alphabet-test-mode ${mode === "text-to-audio" ? "selected" : ""}`} aria-pressed={mode === "text-to-audio"} onClick={() => setMode("text-to-audio")} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setMode("text-to-audio"); }}>
              <TextCard text={selectedLesson.examples[0] ?? ""} label="Matn namunasi" />
              <strong>Matn beriladi</strong><span>Mos audio yozuvni toping</span>
            </div>
          </div>
          <div className="alphabet-test-confirm">
            <Button size="lg" disabled={!mode} onClick={() => mode && beginTest(mode)}>Testni boshlash <ArrowRight /></Button>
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

function AudioCard({ audioUrl, label, state, onSelect, disabled = false }: { audioUrl: string; label: string; state?: CardState; onSelect?: () => void; disabled?: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => {
    audioRef.current?.pause();
    releaseAudio(audioRef.current);
  }, []);
  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await playExclusive(audio);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }
  return (
    <div role="button" tabIndex={disabled ? -1 : 0} aria-label={`${label}: audioni ijro etish`} aria-pressed={state === "chosen"} aria-disabled={disabled || undefined}
      onClick={() => { if (disabled) return; onSelect?.(); void togglePlayback(); }}
      onKeyDown={(event) => { if (!disabled && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onSelect?.(); void togglePlayback(); } }}
      className={`test-content-card test-audio-card ${state ? `is-${state}` : ""}`}>
      <audio hidden ref={audioRef} preload="none" src={audioUrl} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} />
      <Play size={46} className="test-audio-icon" aria-hidden="true" />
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
    void audio.play().catch(() => setIsPlaying(false));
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
        src={audioUrl}
        hidden
        preload="metadata"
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
          <p>O‘qish tajribangizni o‘zingizga moslang.</p>
        </div>
      </div>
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
          <div className="setting-row">
            <div>
              <strong>Keng o‘qish oralig‘i</strong>
              <p>Misollar orasidagi qo‘shimcha bo‘shliq</p>
            </div>
            <Button
              variant={state.spacious ? "default" : "outline"}
              role="switch"
              aria-checked={state.spacious}
              aria-label="Keng o‘qish oralig‘i"
              className="toggle-switch"
              onClick={() => state.setSpacious(!state.spacious)}
            >
              <span />
            </Button>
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
    </main>
  );
}
