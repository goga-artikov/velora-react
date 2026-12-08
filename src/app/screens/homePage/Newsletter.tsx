import { useTranslation } from "react-i18next";
import { FormEvent, useState } from "react";
import { sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";

export default function Newsletter() {
  const { t } = useTranslation();
  const [email, setEmail] = useState<string>("");
  const [agree, setAgree] = useState<boolean>(false);

  const subscribeHandler = (e: FormEvent) => {
    e.preventDefault();
    if (!email || !agree) return;
    sweetTopSmallSuccessAlert(t("alerts.subscribed"), 1800);
    setEmail("");
    setAgree(false);
  };

  return (
    <section className="border-t border-line bg-card">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 sm:px-8 md:grid-cols-2 lg:py-24">
        <h2 className="display text-5xl sm:text-6xl">{t("letter.title")}</h2>
        <form onSubmit={subscribeHandler} className="max-w-md">
          <p className="text-[13px] leading-relaxed text-stone">
            {t("letter.text")}
          </p>
          <div className="mt-6 flex">
            <label htmlFor="newsletter-email" className="sr-only">{t("letter.email")}</label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder={t("letter.placeholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field border-r-0"
            />
            <button type="submit" className="btn-ink shrink-0" disabled={!agree}>
              {t("letter.subscribe")}
            </button>
          </div>
          <label className="mt-4 flex items-center gap-3 text-[11px] text-stone">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-3.5 w-3.5 accent-ink" />
            {t("letter.agree")}
          </label>
        </form>
      </div>
    </section>
  );
}
