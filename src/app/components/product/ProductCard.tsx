import { useTranslation } from "react-i18next";
import { useHistory } from "react-router-dom";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { collectionLabel, formatPrice, imageUrl } from "../../../lib/format";

interface ProductCardProps {
  product: Product;
  onAdd: (item: CartItem) => void;
  badge?: string; // masalan "New" yoki "No. 1"
  volumes?: number[]; // shu atirning mavjud hajmlari (bir nechta bo'lsa)
}

/**
 * ÉTHER uslubidagi karta:
 * chap tepada brend® + nom, o'ng tepada hajm / kolleksiya,
 * o'rtada flakon, pastda narx va "Add to bag".
 */
export default function ProductCard({ product, onAdd, badge, volumes }: ProductCardProps) {
  const hasSizes = !!volumes && volumes.length > 1;
  const history = useHistory();
  const { t } = useTranslation();
  const soldOut = product.productLeftCount <= 0;

  const chooseProductHandler = () => history.push(`/products/${product._id}`);

  return (
    <article className="group relative flex flex-col bg-card p-5 sm:p-6">
      <header className="flex items-start justify-between gap-3 text-[11px] leading-snug">
        <div>
          <p className="uppercase tracking-[0.08em]">{product.productBrand}®</p>
          <h3 className="mt-0.5 text-[13px] uppercase tracking-[0.06em] text-stone">{product.productName}</h3>
        </div>
        <p className="shrink-0 text-right text-stone">
          {product.productVolume} ml{hasSizes && " +"} /
          <br />
          {collectionLabel(product.productCollection)}
        </p>
      </header>

      {badge && (
        <span className="absolute left-5 top-16 border border-ink px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] sm:left-6">
          {badge}
        </span>
      )}

      <button
        type="button"
        onClick={chooseProductHandler}
        className="my-6 flex flex-1 items-center justify-center"
        aria-label={t("card.view", { name: `${product.productBrand} ${product.productName}` })}
      >
        <img
          src={imageUrl(product.productImages[0])}
          alt=""
          loading="lazy"
          className="h-56 w-auto object-contain transition-transform duration-700 ease-out group-hover:-translate-y-1.5 sm:h-64"
        />
      </button>

      <footer className="flex items-end justify-between gap-3">
        <p className="font-serif text-2xl leading-none">
          {formatPrice(product.productPrice)}
        </p>
        <button
          type="button"
          disabled={soldOut && !hasSizes}
          onClick={(e) => {
            e.stopPropagation();
            if (hasSizes) return chooseProductHandler(); // avval hajmni tanlasin
            onAdd({
              _id: product._id,
              quantity: 1,
              name: product.productName,
              price: product.productPrice,
              image: product.productImages[0],
              brand: product.productBrand,
              volume: product.productVolume,
            });
          }}
          className="text-[11px] uppercase tracking-[0.14em] underline decoration-1 underline-offset-4 disabled:text-stone disabled:no-underline"
        >
          {hasSizes ? t("card.choose") : soldOut ? t("card.soldOut") : t("card.add")}
        </button>
      </footer>
    </article>
  );
}
