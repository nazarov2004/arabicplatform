import type { MouseEvent } from "react";
import { toast } from "sonner";
import { DocumentDownload } from "iconsax-react";
import { BOOK_SOURCE } from "@/lib/book-source";

export function SourcePage() {
  const book = BOOK_SOURCE;

  const handleDownload = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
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
          <h1>Muallimi Soniy kitobi</h1>
        </div>
      </div>

      <section className="source-card">
        <div
          className="source-cover"
          style={{ background: book.coverColor, borderColor: book.coverAccent }}
        >
          <div className="source-cover-inner">
            <img className="source-cover-logo" src="/logo.webp" alt="Muallimi Soniy logotipi" width={120} height={80} decoding="async" />
            <span className="source-cover-title">{book.title}</span>
            <span className="source-cover-sub">{book.subtitle}</span>
          </div>
        </div>

        <div className="source-info">
          <h2>{book.title}</h2>
          <p className="source-author">{book.author}</p>
          <p className="source-description">{book.description}</p>
          <div className="source-actions">
            <a href={book.pdfUrl} download={book.downloadName} className="source-btn source-btn-ghost" onClick={handleDownload}>
              <DocumentDownload size={18} />
              PDF yuklash
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
