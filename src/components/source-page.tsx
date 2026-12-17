import { toast } from "sonner";
import { DocumentDownload } from "iconsax-react";
import { BOOK_SOURCE } from "@/lib/book-source";

export function SourcePage() {
  const book = BOOK_SOURCE;

  const handleDownload = async () => {
    try {
      const response = await fetch(book.pdfUrl, { method: "HEAD" });
      if (!response.ok) throw new Error(String(response.status));
      const link = document.createElement("a");
      link.href = book.pdfUrl;
      link.download = book.downloadName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Yuklab olish boshlandi", { description: book.downloadName });
    } catch {
      toast.error("Yuklab olib bo‘lmadi", {
        description: "PDF fayl mavjud emas yoki serverda xatolik yuz berdi.",
      });
    }
  };

  return (
    <main className="page source-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ASL MANBA</div>
          <h1>Asl manba</h1>
          <p>Kitobning PDF nusxasini yuklab oling.</p>
        </div>
      </div>

      <section className="source-card">
        <div
          className="source-cover"
          style={{ background: book.coverColor, borderColor: book.coverAccent }}
        >
          <div className="source-cover-inner">
            <img className="source-cover-logo" src="/logo.png" alt="Muallimi Soniy logotipi" />
            <span className="source-cover-title">{book.title}</span>
            <span className="source-cover-sub">{book.subtitle}</span>
          </div>
        </div>

        <div className="source-info">
          <h2>{book.title}</h2>
          <p className="source-author">{book.author}</p>
          <p className="source-description">{book.description}</p>
          <div className="source-actions">
            <button type="button" className="source-btn source-btn-ghost" onClick={handleDownload}>
              <DocumentDownload size={18} />
              Yuklab olish
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
