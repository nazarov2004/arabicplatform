import type { MouseEvent } from "react";
import { DocumentDownload } from "iconsax-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { BOOK_SOURCE } from "@/lib/book-source";

async function downloadBook(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  try {
    const response = await fetch(BOOK_SOURCE.pdfUrl, { method: "HEAD" });
    if (!response.ok) throw new Error(String(response.status));
    const link = document.createElement("a");
    link.href = BOOK_SOURCE.pdfUrl;
    link.download = BOOK_SOURCE.downloadName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success("Yuklab olish boshlandi", { description: BOOK_SOURCE.downloadName });
  } catch {
    toast.error("Yuklab olib bo‘lmadi", {
      description: "PDF fayl mavjud emas yoki serverda xatolik yuz berdi.",
    });
  }
}

export function PdfDownloadButton() {
  return (
    <Button asChild size="lg" variant="outline">
      <a href={BOOK_SOURCE.pdfUrl} download={BOOK_SOURCE.downloadName} onClick={downloadBook}>
        <DocumentDownload /> PDF yuklash
      </a>
    </Button>
  );
}
