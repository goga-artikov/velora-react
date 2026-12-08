import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveNewProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/product/ProductCard";
import SectionHeading from "../../components/product/SectionHeading";
import { groupPerfumes } from "../../../lib/format";

const newProductsRetriever = createSelector(retrieveNewProducts, (newProducts) => ({ newProducts }));

const NEW_DAYS = 30; // shu kundan yangi parfyumlarga "New" belgisi

/** FRESH: eng yangi parfyumlar (createdAt bo'yicha) */
export default function NewProducts({ onAdd }: { onAdd: (item: CartItem) => void }) {
  const { newProducts } = useSelector(newProductsRetriever);
  const { t } = useTranslation();
  const isNew = (product: Product) =>
    Date.now() - new Date(product.createdAt).getTime() < NEW_DAYS * 24 * 60 * 60 * 1000;

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-28">
      <SectionHeading
        title={t("fresh.title")}
        note={t("fresh.note")}
        link={{ to: "/products", label: t("fresh.viewAll") }}
      />

      {newProducts.length === 0 ? (
        <p className="border-t border-line py-16 text-center text-stone">
          {t("fresh.empty")}
        </p>
      ) : (
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {groupPerfumes(newProducts).slice(0, 4).map(({ product, volumes }) => (
            <ProductCard
              key={product._id}
              product={product}
              volumes={volumes}
              onAdd={onAdd}
              badge={isNew(product) ? t("fresh.badge") : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}
