export type BookSource = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  author: string;
  pdfUrl: string;
  downloadName: string;
  coverColor: string;
  coverAccent: string;
};

// Asl manba bo‘limidagi PDF kitob(lar) manbasi.
// PDF fayl `public/books` ichida joylashgan — CORS muammosi bo‘lmaydi.
export const BOOK_SOURCE: BookSource = {
  id: "muallimi-soniy",
  title: "Muallimi Soniy",
  subtitle: "Arab yozuvini o‘rganish qo‘llanmasi",
  description:
    "Ahmad Hodiy Maqsudiyning «Muallimi Soniy» kitobi — arab alifbosidan boshlab, qoidalar, misollar va mashqlar orqali o‘qishni o‘rgatuvchi asl manba.",
  author: "Ahmad Hodiy Maqsudiy",
  pdfUrl: "/books/muallimi-soniy.pdf",
  downloadName: "Muallimi Soniy.pdf",
  coverColor: "#1f3a5f",
  coverAccent: "#c9a227",
};