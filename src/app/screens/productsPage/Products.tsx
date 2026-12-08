import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { setProducts } from "./slice";
import { retrieveProducts } from "./selector";
import { Product, ProductInquiry } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";
import { ProductCollection } from "../../../lib/enums/product.enum";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/product/ProductCard";
import { collectionLabel, groupPerfumes } from "../../../lib/format";

/** DISPATCHER: parfyumlar ro'yxatini Redux Store-ga yuborish */
const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});

/** SELECTOR: Store'dagi 'products' ro'yxatini o'qib olish */
const productsRetriever = createSelector(retrieveProducts, (products) => ({
  products,
}));

interface ProductsProps {
  onAdd: (item: CartItem) => void;
}

// har bir atirning 2–3 hajmi alohida mahsulot, ular bitta kartaga yig'iladi — shuning uchun ko'proq olamiz
const LIMIT = 24;
const sortOptions = [
  { value: "createdAt", label: "products.newIn" },
  { value: "productViews", label: "products.mostViewed" },
  { value: "productPrice", label: "products.priceLow" },
];

export default function Products(props: ProductsProps) {
  const { onAdd } = props;
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);
  const location = useLocation();
  const { t } = useTranslation();

  // URL'dagi ?collection=MEN ni boshlang'ich filtr qilib olamiz
  const initialCollection = new URLSearchParams(location.search).get("collection") as ProductCollection | null;

  // Filtrlash so'rovi (Inquiry) state-i
  const [productSearch, setProductSearch] = useState<ProductInquiry>({
    page: 1,
    limit: LIMIT,
    order: "createdAt",
    ...(initialCollection ? { productCollection: initialCollection } : {}),
    search: "",
  });
  const [searchText, setSearchText] = useState<string>("");

  // Footer yoki kolleksiya bannerlaridan kelganda filtrni yangilash
  useEffect(() => {
    const collection = new URLSearchParams(location.search).get("collection") as ProductCollection | null;
    setProductSearch((prev) => {
      const next = { ...prev, page: 1 };
      if (collection) next.productCollection = collection;
      else delete next.productCollection;
      return next;
    });
  }, [location.search]);

  // productSearch o'zgarganda backenddan ma'lumot olish va Redux-ga yuklash
  useEffect(() => {
    const product = new ProductService();
    product
      .getProducts(productSearch)
      .then((data) => setProducts(data))
      .catch((err) => console.log(err));
  }, [productSearch]);

  useEffect(() => {
    if (searchText === "") {
      productSearch.search = "";
      setProductSearch({ ...productSearch });
    }
  }, [searchText]);

  /** HANDLERS **/

  const searchCollectionHandler = (collection?: ProductCollection) => {
    delete productSearch.search;
    productSearch.page = 1;
    if (collection) productSearch.productCollection = collection;
    else delete productSearch.productCollection;
    setSearchText("");
    setProductSearch({ ...productSearch });
  };

  const searchOrderHandler = (order: string) => {
    productSearch.page = 1;
    productSearch.order = order;
    setProductSearch({ ...productSearch });
  };

  const searchProductHandler = () => {
    delete productSearch.productCollection;
    productSearch.page = 1;
    productSearch.search = searchText;
    setProductSearch({ ...productSearch });
  };

  const paginationHandler = (value: number) => {
    productSearch.page = value;
    setProductSearch({ ...productSearch });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeCollection = productSearch.productCollection;
  const title = activeCollection ? collectionLabel(activeCollection) : productSearch.search ? `“${productSearch.search}”` : t("products.title");
  const hasNext = products.length === LIMIT;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 sm:px-8">
      {/* sarlavha + qidiruv */}
      <header className="grid gap-8 pb-10 pt-14 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-stone">Velora Parfums</p>
          <h1 className="display mt-3 text-7xl sm:text-8xl">{title}</h1>
        </div>
        <div className="flex w-full items-center border-b border-ink md:w-80">
          <label htmlFor="product-search" className="sr-only">{t("products.search")}</label>
          <input
            id="product-search"
            type="search"
            placeholder={t("products.search")}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") searchProductHandler();
            }}
            className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-stone [&::-webkit-search-cancel-button]:hidden"
          />
          {searchText && (
            <button type="button" aria-label={t("products.clear")} onClick={() => setSearchText("")} className="px-1 text-stone">
              <X size={16} strokeWidth={1.4} />
            </button>
          )}
          <button type="button" aria-label={t("products.searchBtn")} onClick={searchProductHandler} className="pl-2">
            <Search size={18} strokeWidth={1.4} />
          </button>
        </div>
      </header>

      {/* filtrlar */}
      <div className="flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]" role="tablist" aria-label={t("collections.aria")}>
          <button
            type="button"
            role="tab"
            aria-selected={!activeCollection}
            onClick={() => searchCollectionHandler()}
            className={!activeCollection ? "underline decoration-1 underline-offset-[6px]" : "text-stone hover:text-ink"}
          >
            {t("products.all")}
          </button>
          {Object.values(ProductCollection).map((collection) => (
            <button
              key={collection}
              type="button"
              role="tab"
              aria-selected={activeCollection === collection}
              onClick={() => searchCollectionHandler(collection)}
              className={
                activeCollection === collection
                  ? "underline decoration-1 underline-offset-[6px]"
                  : "text-stone hover:text-ink"
              }
            >
              {collectionLabel(collection)}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-[13px]">
          <span className="text-stone">{t("products.sort")}</span>
          <select
            value={productSearch.order}
            onChange={(e) => searchOrderHandler(e.target.value)}
            className="cursor-pointer bg-transparent pr-1 outline-none"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* parfyumlar */}
      {products.length === 0 ? (
        <div className="py-28 text-center">
          <p className="font-serif text-4xl">{t("products.notFound")}</p>
          <p className="mt-3 text-sm text-stone">{t("products.notFoundText")}</p>
          <button type="button" className="btn-line mt-8" onClick={() => searchCollectionHandler()}>
            {t("products.showAll")}
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {groupPerfumes(products).map(({ product, volumes }) => (
            <ProductCard key={product._id} product={product} volumes={volumes} onAdd={onAdd} />
          ))}
        </div>
      )}

      {/* sahifalash */}
      {(productSearch.page > 1 || hasNext) && (
        <nav className="mt-12 flex items-center justify-center gap-8 text-[13px]" aria-label={t("products.pages")}>
          <button
            type="button"
            disabled={productSearch.page === 1}
            onClick={() => paginationHandler(productSearch.page - 1)}
            className="link-quiet disabled:text-stone disabled:no-underline"
          >
            {t("products.prev")}
          </button>
          <span className="font-serif text-xl">{productSearch.page}</span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => paginationHandler(productSearch.page + 1)}
            className="link-quiet disabled:text-stone disabled:no-underline"
          >
            {t("products.next")}
          </button>
        </nav>
      )}
    </div>
  );
}
