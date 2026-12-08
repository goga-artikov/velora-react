import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Hills from "../../components/product/Hills";

export default function Hero() {
  const { t } = useTranslation();
  return (
    <section className="grain relative h-[100svh] min-h-[600px] overflow-hidden bg-moss text-paper">
      <Hills className="absolute inset-0 h-full w-full" />

      <div className="relative flex h-full flex-col items-center justify-center px-5">
        <h1 className="display rise-in text-[22vw] sm:text-[17vw] lg:text-[15rem]">Velora</h1>
      </div>

      <div className="absolute inset-x-0 bottom-10 flex flex-col items-center px-6 text-center">
        <p className="max-w-md text-[12px] leading-relaxed text-paper/75">
          {t("hero.text")}
        </p>
        <Link to="/products" className="link-quiet mt-5 text-paper">
          {t("hero.cta")}
        </Link>
      </div>
    </section>
  );
}
