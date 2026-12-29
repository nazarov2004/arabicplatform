import { lessons } from "@/lib/learning-content";

export const AUTHOR = {
  name: "Ahmad Hodiy Maqsudiy",
  arabicName: "احمد هادی مقصودی",
  image: "/images/ahmad-hodiy-maqsudiy.webp",
  birthDate: "1868-09-28",
  deathDate: "1941-06-28",
};

export const AUTHOR_TIMELINE = [
  { year: "1868", text: "28-sentabrda Qozon guberniyasining Tashsu qishlog‘ida tug‘ilgan." },
  { year: "1881", text: "Qozonga kelib, «Qosimiya» madrasasida o‘qigan, keyin shu yerda dars bergan." },
  {
    year: "1892",
    text: "«Muallimi avval» alifbosini chiqargan. U 30 martadan ortiq qayta nashr etilgan, «Muallimi Soniy» esa uning davomi bo‘lgan.",
  },
  {
    year: "1896",
    text: "Turkiya va Qrimdan Qozonga qaytgan. Qrimda Ismoil Gasprinskiy taklifi bilan «Zinjirli» madrasasida dars bergan.",
  },
  {
    year: "1906",
    text: "«Yulduz» gazetasiga asos solgan va uni 1918-yilgacha chiqargan. Qozonda tatar kutubxonasini ochishda qatnashgan.",
  },
  { year: "1933", text: "Soxta ayblov bilan qamalib, Vyatkaga surgun qilingan." },
  { year: "1941", text: "28-iyunda Qozonda vafot etgan." },
];

export const ABOUT_FAQ: { question: string; answer: string }[] = [
  {
    question: "Muallimi Soniy nima degani?",
    answer:
      "Arabcha «معلم ثاني» — «ikkinchi muallim» degani. Kitob muallifning «Muallimi avval» («Birinchi muallim») alifbosining davomi bo‘lgani uchun shunday nomlangan.",
  },
  {
    question: "Arab alifbosida nechta harf bor?",
    answer:
      "Arab alifbosida 28 ta harf bor. Ular o‘ngdan chapga yoziladi, bosh va kichik harflarga bo‘linmaydi. Har bir harf alohida, so‘z boshida, o‘rtasida va oxirida keladigan shakllarga ega.",
  },
  {
    question: "Darslarni qaysi tartibda o‘rganish kerak?",
    answer:
      "Kitobdagi tartibda: avval harflar va harakatlar, keyin madd, tashdid, tanvin, vaqf va idg‘om qoidalari, oxirida imon kalimalari. Navbatdagi dars oldingisi tugatilgach ochiladi.",
  },
  {
    question: "Sayt bepulmi, ro‘yxatdan o‘tish kerakmi?",
    answer: `Ha, ${lessons.length} ta darsning hammasi, audio va testlar bepul. Ro‘yxatdan o‘tish shart emas: ismingiz va natijalaringiz faqat o‘z qurilmangizda saqlanadi.`,
  },
  {
    question: "Muallimi Soniy kitobini PDF yuklab olsa bo‘ladimi?",
    answer: "Ha, kitobning asl nusxasini shu sahifadagi «PDF yuklash» tugmasi orqali bepul yuklab olish mumkin.",
  },
];
