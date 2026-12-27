import { Link } from "@tanstack/react-router";
import { ArrowRight, Book, Book1, DocumentDownload, Task, TickCircle, VolumeHigh } from "iconsax-react";

import { Button } from "@/components/ui/button";
import arabicLearningImage from "@/assets/images/chapter-arabic-learning.webp";
import harakatImage from "@/assets/images/chapter-harakatlar.webp";
import duasImage from "@/assets/images/chapter-duas.webp";
import { ABOUT_FAQ } from "@/lib/about-content";
import { chapters, lessons } from "@/lib/learning-content";

const clipCount = lessons.reduce(
  (total, lesson) =>
    total +
    (lesson.exampleAudioUrls?.filter(Boolean).length ?? 0) +
    (lesson.duas?.reduce((sum, dua) => sum + (dua.audioUrls?.length ?? 0), 0) ?? 0),
  0,
);

const stats = [
  { value: String(lessons.length), label: "bepul dars" },
  { value: "28", label: "arab harfi" },
  { value: `${Math.floor(clipCount / 100) * 100}+`, label: "audio talaffuz" },
  { value: String(chapters.length), label: "bo‘lim" },
];

const chapterDetails: Record<number, { image: string; text: string; topics: string[] }> = {
  1: {
    image: arabicLearningImage,
    text: "Har bir harfning talaffuzi va harakatlar bilan o‘qilishi, so‘zlar ichidagi misollar.",
    topics: ["28 ta harf", "Fatha", "Kasra", "Domma"],
  },
  2: {
    image: harakatImage,
    text: "Harflarni qo‘shib, cho‘zib va to‘g‘ri to‘xtab o‘qish: tajvidning asosiy qoidalari.",
    topics: ["Madd", "Tashdid", "Tanvin", "Vasl", "Vaqf", "Idg‘om"],
  },
  4: {
    image: duasImage,
    text: "Imon kalimalari: arabcha matni, o‘zbekcha tarjimasi va audiosi bilan.",
    topics: ["Tayyiba", "Shahodat", "Tavhid", "Mujmal va mufassal imon"],
  },
};

const steps = [
  { icon: Book1, title: "Izohni o‘qing", text: "Har bir qoida kitobdagidek qisqa va sodda tushuntirilgan." },
  { icon: VolumeHigh, title: "Bosib tinglang", text: "Arabcha harf yoki so‘zni bossangiz, talaffuzi eshitiladi." },
  { icon: TickCircle, title: "Takrorlang", text: "Ovoz chiqarib qaytaring va darsni «Tugatish» bilan yakunlang." },
  { icon: Task, title: "Testda sinang", text: "Audio va matnni moslashtirib, bilimingizni tekshiring." },
];

export function AboutPage() {
  return (
    <main className="page about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <div className="eyebrow">KITOB VA LOYIHA</div>
          <h1>Muallimi Soniy haqida</h1>
          <p>
            «Muallimi Soniy» (<span lang="ar" dir="rtl">معلم ثاني</span>, Муаллими соний) — arab alifbosidan boshlab
            Qur’on o‘qishgacha olib boradigan mashhur qo‘llanma. Biz uni ovozli va interaktiv onlayn darslarga
            aylantirdik.
          </p>
          <div className="about-actions">
            <Button asChild size="lg">
              <Link to="/lessons">Darslarni ko‘rish <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/source"><DocumentDownload /> Kitob PDF</Link>
            </Button>
          </div>
        </div>
        <img src="/images/lingora-bird-mascot-large.webp" alt="" width={180} height={180} decoding="async" />
      </section>

      <dl className="about-stats">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dd>{stat.value}</dd>
            <dt>{stat.label}</dt>
          </div>
        ))}
      </dl>

      <div className="about-columns">
        <section className="about-card">
          <h2>Kitob haqida</h2>
          <p>
            Kitob birinchi marta 1890-yillarda Qozonda chop etilgan. U muallifning «Muallimi avval» alifbosining davomi
            bo‘lib, arabcha o‘qish va yozishni o‘rgatadi.
          </p>
          <p>
            Avval harflar, keyin ikki-uch harfni qo‘shib o‘qish, so‘ngra so‘zlar va tajvidning eng muhim qoidalari
            beriladi. Shu sodda tartibi tufayli kitob tatarlar, o‘zbeklar, qozoqlar, qirg‘izlar va boshqirdlar orasida keng
            tarqalgan. O‘zbekistonda u hozir ham qayta nashr qilinadi.
          </p>
        </section>
        <section className="about-card">
          <h2>Muallif: Ahmad Hodiy Maqsudiy</h2>
          <p>
            Ahmad Hodiy Maqsudiy (1868–1941) — tatar ma’rifatparvari, tilshunos va pedagog. Qozon guberniyasining Tashsu
            qishlog‘ida tug‘ilgan, Qozondagi «Qosimiya» madrasasida o‘qigan va dars bergan.
          </p>
          <p>
            1906-yilda «Yulduz» gazetasiga asos solgan. Alifbo, grammatika va arab tili bo‘yicha darsliklari ko‘p marta
            qayta nashr etilgan.
          </p>
        </section>
      </div>

      <section>
        <h2 className="about-title">Nimalarni o‘rganasiz</h2>
        <div className="about-chapters">
          {chapters.map((chapter) => {
            const details = chapterDetails[chapter.id]!;
            return (
              <article className="about-card about-chapter" key={chapter.id}>
                <img src={details.image} alt="" width={64} height={64} loading="lazy" decoding="async" />
                <h3>{chapter.title}</h3>
                <p>{details.text}</p>
                <ul>{details.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                <span className="about-count">
                  <Book size={14} aria-hidden="true" /> {lessons.filter((lesson) => lesson.chapter === chapter.id).length} ta dars
                </span>
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="about-title">Dars qanday o‘tadi</h2>
        <ol className="about-steps">
          {steps.map((step) => (
            <li className="about-card" key={step.title}>
              <span className="about-step-icon"><step.icon size={20} aria-hidden="true" /></span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="about-title">Ko‘p so‘raladigan savollar</h2>
        <div className="about-faq">
          {ABOUT_FAQ.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
