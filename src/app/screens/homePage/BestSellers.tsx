import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveBestSellers } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/product/ProductCard";
import SectionHeading from "../../components/product/SectionHeading";

const bestSellersRetriever = createSelector(retrieveBestSellers, (bestSellers) => ({ bestSellers }));

/** BEST SELLERS: to'langan buyurtmalarda eng ko'p sotilgan parfyumlar */
export default function BestSellers({ onAdd }: { onAdd: (item: CartItem) => void }) {
  const { bestSellers } = useSelector(bestSellersRetriever);

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-28">
      <SectionHeading title="Best sellers" note="The perfumes our customers buy most." />

      {bestSellers.length === 0 ? (
        <p className="border-t border-line py-16 text-center text-stone">
          Best sellers appear here after the first paid orders.
        </p>
      ) : (
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product: Product, index: number) => (
            <div key={product._id} className="relative flex flex-col bg-card">
              <ProductCard product={product} onAdd={onAdd} badge={`No. ${index + 1}`} />
              {product.soldCount !== undefined && (
                <p className="border-t border-line px-5 py-3 text-[11px] text-stone sm:px-6">
                  {product.soldCount} sold
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
