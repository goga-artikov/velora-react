import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePopularProducts } from "./selector";
import { imageUrl } from "../../../lib/format";

const popularProductsRetriever = createSelector(retrievePopularProducts, (popularProducts) => ({
  popularProducts,
}));

export default function GiftBanner() {
  const { t } = useTranslation();
  // ikkita flakon bazadagi mashhur atirlardan (1-o'rindagisi Featured'da turibdi)
  const { popularProducts } = useSelector(popularProductsRetriever);
  const [left, right] = popularProducts.slice(1, 3);
  return (
    <section className="grid bg-ink text-paper md:grid-cols-2">
      <div className="flex flex-col justify-between px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
        <div className="flex justify-between text-[11px] uppercase tracking-[0.12em] text-paper/60">
          <p>Velora<br />Parfums</p>
          <p className="whitespace-pre-line text-right">{t("gift.every")}</p>
        </div>
        <div className="mt-16">
          <h2 className="display whitespace-pre-line text-6xl sm:text-7xl lg:text-8xl">{t("gift.title")}</h2>
          <p className="mt-6 max-w-sm text-[13px] leading-relaxed text-paper/65">
            {t("gift.text")}
          </p>
          <Link to="/products" className="btn-line mt-8 border-paper text-paper hover:bg-paper hover:text-ink">
            {t("gift.cta")}
          </Link>
        </div>
      </div>
      <div className="grain relative min-h-[420px] overflow-hidden bg-[radial-gradient(80%_70%_at_50%_60%,#3a3a3a_0%,#161616_70%)]">
        {left && (
        <img
          src={imageUrl(left.productImages[0])}
          alt=""
          loading="lazy"
          className="absolute bottom-[10%] left-[16%] h-[64%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]"
        />
        )}
        {right && (
        <img
          src={imageUrl(right.productImages[0])}
          alt=""
          loading="lazy"
          className="absolute bottom-[10%] right-[14%] h-[50%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]"
        />
        )}
      </div>
    </section>
  );
}
