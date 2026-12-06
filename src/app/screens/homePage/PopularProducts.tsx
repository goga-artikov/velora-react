import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePopularProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/product/ProductCard";

const popularProductsRetriever = createSelector(retrievePopularProducts, (popularProducts) => ({
  popularProducts,
}));

export default function PopularProducts({ onAdd }: { onAdd: (item: CartItem) => void }) {
  const { popularProducts } = useSelector(popularProductsRetriever);
  if (popularProducts.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="mb-10 grid gap-4 md:grid-cols-2 md:items-end">
        <h2 className="display text-5xl sm:text-6xl">Most viewed</h2>
        <p className="max-w-sm text-[13px] leading-relaxed text-stone md:justify-self-end">
          The perfumes our visitors open most often this week.
        </p>
      </div>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {popularProducts.map((product: Product) => (
          <ProductCard key={product._id} product={product} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}
