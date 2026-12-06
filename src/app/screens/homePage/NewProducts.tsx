import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveNewProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/product/ProductCard";

const newProductsRetriever = createSelector(retrieveNewProducts, (newProducts) => ({ newProducts }));

export default function NewProducts({ onAdd }: { onAdd: (item: CartItem) => void }) {
  const { newProducts } = useSelector(newProductsRetriever);

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="mb-10 flex items-end justify-between gap-6">
        <h2 className="display text-5xl sm:text-6xl">The collection</h2>
        <Link to="/products" className="link-quiet shrink-0">
          View all
        </Link>
      </div>

      {newProducts.length === 0 ? (
        <p className="border-t border-line py-16 text-center text-stone">
          New perfumes will appear here as soon as they arrive.
        </p>
      ) : (
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {newProducts.map((product: Product) => (
            <ProductCard key={product._id} product={product} onAdd={onAdd} />
          ))}
        </div>
      )}
    </section>
  );
}
