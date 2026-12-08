import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { changeLanguage, Language, languages } from "../../../lib/i18n";

interface LanguageSwitcherProps {
  inline?: boolean; // mobil menyuda: uchta tugma bir qatorda
}

/** Til tanlash: EN / UZ / KO */
export default function LanguageSwitcher({ inline = false }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = i18n.language as Language;

  // tashqariga bosilsa yopiladi
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (inline) {
    return (
      <div className="flex gap-2" role="group" aria-label={t("lang.label")}>
        {languages.map((lang) => (
          <button
            key={lang}
            type="button"
            aria-pressed={current === lang}
            onClick={() => changeLanguage(lang)}
            className={`flex-1 border py-2.5 text-[13px] ${current === lang ? "border-ink bg-ink text-paper" : "border-line"}`}
          >
            {t(`lang.${lang}`)}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={t("lang.label")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]"
      >
        <Globe size={16} strokeWidth={1.4} />
        {current}
      </button>
      {open && (
        <ul className="fade-in absolute right-0 top-9 w-40 border border-line bg-card py-2 text-[13px] text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
          {languages.map((lang) => (
            <li key={lang}>
              <button
                type="button"
                onClick={() => {
                  changeLanguage(lang);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-left hover:bg-paper ${current === lang ? "font-medium" : "text-stone"}`}
              >
                {t(`lang.${lang}`)}
                {current === lang && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
