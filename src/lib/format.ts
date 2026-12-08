import { ProductCollection } from "./enums/product.enum";
import { serverApi } from "./config";
import { Product } from "./types/product";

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
  `${serverApi}/uploads/products/${name}.png`;

/** Bir atir (brend + nom) — har xil hajmlari alohida mahsulot sifatida saqlanadi */
export const isSamePerfume = (a: Product, b: Product): boolean =>
  a.productBrand.trim().toLowerCase() === b.productBrand.trim().toLowerCase() &&
  a.productName.trim().toLowerCase() === b.productName.trim().toLowerCase();

export interface PerfumeGroup {
  product: Product; // kartada ko'rinadigani (eng kichik hajm)
  volumes: number[]; // mavjud hajmlar: [30, 50, 100]
}

/** Ro'yxatdagi bir xil atirlarni bitta kartaga yig'ish (tartib saqlanadi) */
export const groupPerfumes = (products: Product[]): PerfumeGroup[] => {
  const groups: { items: Product[] }[] = [];
  products.forEach((product) => {
    const group = groups.find((g) => isSamePerfume(g.items[0], product));
    if (group) group.items.push(product);
    else groups.push({ items: [product] });
  });
  return groups.map(({ items }) => {
    const sorted = [...items].sort((a, b) => a.productVolume - b.productVolume);
    return { product: sorted[0], volumes: sorted.map((p) => p.productVolume) };
  });
};
