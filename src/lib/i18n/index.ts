import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en";
import uz from "./uz";
import ko from "./ko";

export const languages = ["en", "uz", "ko"] as const;
export type Language = (typeof languages)[number];

// Tanlangan til brauzerda saqlanadi (keyingi safar ham shu til ochiladi)
const saved = localStorage.getItem("lang") as Language | null;
const initial: Language = saved && languages.includes(saved) ? saved : "en";

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, uz: { translation: uz }, ko: { translation: ko } },
  lng: initial,
  fallbackLng: "en",
  interpolation: { escapeValue: false }, // React o'zi xavfsiz qiladi
});

document.documentElement.lang = initial;

/** Tilni almashtirish: i18n + localStorage + <html lang> */
export const changeLanguage = (lang: Language) => {
  i18n.changeLanguage(lang);
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
};

/** Sana formatlash uchun tilga mos locale */
export const dateLocale = (): string =>
  ({ en: "en-GB", uz: "uz-UZ", ko: "ko-KR" } as Record<string, string>)[i18n.language] ?? "en-GB";

export default i18n;
