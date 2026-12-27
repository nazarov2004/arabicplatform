import { lessons } from "@/lib/learning-content";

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
    answer: "Ha, kitobning asl nusxasini «Asl manba» sahifasidan PDF shaklida bepul yuklab olish mumkin.",
  },
];
