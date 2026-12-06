import { ProductCollection } from "./enums/product.enum";
import { serverApi } from "./config";

/** $325 yoki $1,240 */
export const formatPrice = (value: number): string =>
  `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/** MEN -> Men's, NICHE -> Niche */
export const collectionLabel = (collection: ProductCollection): string => {
  switch (collection) {
    case ProductCollection.MEN:
      return "Men's";
    case ProductCollection.WOMEN:
      return "Women's";
    case ProductCollection.UNISEX:
      return "Unisex";
    case ProductCollection.NICHE:
      return "Niche";
    default:
      return collection;
  }
};

/** Backend'dagi rasm yo'li -> to'liq URL */
export const imageUrl = (path?: string): string =>
  path ? `${serverApi}/${path}` : "/favicon.svg";

/** Seed qilingan original flakon rasmi (kolleksiya bannerlari uchun) */
export const seedImage = (name: string): string =>
  `${serverApi}/uploads/products/${name}.jpg`;
