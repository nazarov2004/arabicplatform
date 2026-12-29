import { AUTHOR, AUTHOR_TIMELINE } from "@/lib/about-content";

export function AuthorCard() {
  return (
    <section className="author-card" aria-labelledby="author-name">
      <div className="author-intro">
        <div className="author-photo">
          <img src={AUTHOR.image} alt={`${AUTHOR.name} surati`} width={220} height={220} decoding="async" />
        </div>
        <div className="author-kicker">KITOB MUALLIFI</div>
        <h2 id="author-name">{AUTHOR.name}</h2>
        <p className="author-arabic" lang="ar" dir="rtl">{AUTHOR.arabicName}</p>
        <p className="author-years">1868 – 1941</p>
        <p className="author-role">Tatar ma’rifatparvari, tilshunos, pedagog va noshir</p>
      </div>

      <div className="author-story">
        <h3>Tarjimai holi</h3>
        <p>
          Ahmad Hodiy Maqsudiy mulla oilasida tug‘ilgan, taniqli davlat arbobi Sadri Maqsudiyning akasi. U bolalarni tez
          va oson savod chiqarishga o‘rgatadigan yangi usul tarafdori bo‘lgan va umrini xalq ma’rifatiga bag‘ishlagan.
        </p>
        <p>
          O‘ttizdan ortiq darslik va qo‘llanma yozgan. Alifbolaridan tatarlar bilan birga o‘zbek, qozoq, qirg‘iz va
          boshqird bolalari ham savod chiqargan.
        </p>
        <ol className="author-timeline">
          {AUTHOR_TIMELINE.map((item) => (
            <li key={item.year}>
              <strong>{item.year}</strong>
              <span>{item.text}</span>
            </li>
          ))}
        </ol>
        <small className="author-credit">Surat: Wikimedia Commons (ommaviy mulk)</small>
      </div>
    </section>
  );
}
