import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePopularProducts } from "./selector";
import { CartItem } from "../../../lib/types/search";
import { collectionLabel, formatPrice, imageUrl } from "../../../lib/format";

const popularProductsRetriever = createSelector(retrievePopularProducts, (popularProducts) => ({
  popularProducts,
}));

/** Eng mashhur parfyum: chapda ma'lumot varag'i, o'ngda katta flakon */
export default function Featured({ onAdd }: { onAdd: (item: CartItem) => void }) {
  const { popularProducts } = useSelector(popularProductsRetriever);
  const { t } = useTranslation();
  const product = popularProducts[0];
  if (!product) return null;

  return (
    <section className="grid bg-card md:grid-cols-[1fr_1.25fr]">
      {/* ma'lumot varag'i */}
      <div className="flex flex-col justify-between px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-stone">{t("featured.eyebrow")}</p>
          <h2 className="display mt-4 text-6xl lg:text-7xl">{product.productName}</h2>
          <p className="mt-3 text-[13px] uppercase tracking-[0.1em]">{product.productBrand}</p>
          {product.productDesc && (
            <p className="mt-8 max-w-sm text-[14px] leading-relaxed text-stone">{product.productDesc}</p>
          )}
        </div>

        <div className="mt-12">
          <dl className="max-w-md">
            <div className="spec-row">
              <dt>{t("featured.collection")}</dt>
              <dd>{collectionLabel(product.productCollection)}</dd>
            </div>
            <div className="spec-row">
              <dt>{t("featured.size")}</dt>
              <dd>{product.productVolume} ml</dd>
            </div>
            <div className="spec-row">
              <dt>{t("featured.price")}</dt>
              <dd>{formatPrice(product.productPrice)}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <button
              type="button"
              className="btn-ink"
              onClick={() =>
                onAdd({
                  _id: product._id,
                  quantity: 1,
                  name: product.productName,
                  price: product.productPrice,
                  image: product.productImages[0],
                  brand: product.productBrand,
                  volume: product.productVolume,
                })
              }
            >
              {t("featured.add")}
            </button>
            <Link to={`/products/${product._id}`} className="link-quiet">
              {t("featured.details")}
            </Link>
          </div>
        </div>
      </div>

      {/* katta flakon: issiq jigarrang fonda */}
      <div className="grain relative flex min-h-[520px] items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_70%_10%,#e08a3c_0%,#b8642a_30%,#5a3420_70%,#2b170d_100%)] lg:min-h-[680px]">
        <img
          src={imageUrl(product.productImages[0])}
          alt={`${product.productBrand} ${product.productName}`}
          className="relative h-[70%] max-h-[560px] w-auto object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,0.45)]"
        />
      </div>
    </section>
  );
}
