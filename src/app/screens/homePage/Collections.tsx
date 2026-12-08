import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ProductCollection } from "../../../lib/enums/product.enum";
import { collectionLabel, imageUrl } from "../../../lib/format";
import { Product } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";

// Har bir kolleksiya banneri: rang va joylashuv. Rasm esa bazadan olinadi
// (shu kolleksiyaning eng ko'p ko'rilgan atiri), shuning uchun atir o'chirilsa rasm ham almashadi.
const tiles = [
  {
    collection: ProductCollection.MEN,
    title: "Men's",
    bg: "bg-[radial-gradient(90%_80%_at_70%_20%,#6d6d6d_0%,#2b2b2b_55%,#0e0e0e_100%)] text-paper",
    imageClass: "grayscale contrast-110",
    size: "aspect-[4/5]",
    wide: false,
  },
  {
    collection: ProductCollection.WOMEN,
    title: "Women's",
    bg: "bg-[radial-gradient(90%_80%_at_30%_20%,#fdf7f4_0%,#efdcd5_60%,#ddbfb5_100%)] text-ink",
    imageClass: "",
    size: "aspect-[4/5]",
    wide: false,
  },
  {
    collection: ProductCollection.UNISEX,
    title: "Unisex",
    bg: "bg-[linear-gradient(160deg,#f3f6f9_0%,#dbe5ee_55%,#bccddd_100%)] text-ink",
    imageClass: "",
    size: "aspect-[16/10]",
    wide: true,
  },
  {
    collection: ProductCollection.NICHE,
    title: "Niche",
    bg: "bg-[linear-gradient(160deg,#f6f1e7_0%,#e6dac4_55%,#cdb994_100%)] text-ink",
    imageClass: "",
    size: "aspect-[16/10]",
    wide: true,
  },
];

/** Kolleksiya bannerlari: MEN'S / WOMEN'S / UNISEX / NICHE */
export default function Collections() {
  const { t } = useTranslation();
  const [covers, setCovers] = useState<Partial<Record<ProductCollection, Product>>>({});

  useEffect(() => {
    const product = new ProductService();
    tiles.forEach((tile) => {
      product
        .getProducts({ page: 1, limit: 1, order: "productViews", productCollection: tile.collection })
        .then((data) => setCovers((prev) => ({ ...prev, [tile.collection]: data[0] })))
        .catch((err) => console.log(err));
    });
  }, []);
  return (
    <section className="grid gap-px bg-line md:grid-cols-2" aria-label={t("collections.aria")}>
      {tiles.map((tile) => (
        <Link
          key={tile.collection}
          to={`/products?collection=${tile.collection}`}
          className={`grain group relative flex flex-col items-center justify-end overflow-hidden pb-12 ${tile.bg} ${tile.size}`}
        >
          {covers[tile.collection] && (
          <img
            src={imageUrl(covers[tile.collection]!.productImages[0])}
            alt=""
            loading="lazy"
            className={`absolute left-1/2 -translate-x-1/2 object-contain transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04] ${
              tile.wide ? "top-[7%] h-[48%] drop-shadow-[0_20px_20px_rgba(0,0,0,0.25)]" : "top-[8%] h-[58%] drop-shadow-[0_30px_30px_rgba(0,0,0,0.35)]"
            } ${tile.imageClass}`}
          />
          )}
          <h2 className="display relative text-6xl sm:text-7xl lg:text-8xl">{collectionLabel(tile.collection)}</h2>
          <span className="link-quiet relative mt-4">{t("collections.view")}</span>
        </Link>
      ))}
    </section>
  );
}
