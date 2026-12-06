import { Link } from "react-router-dom";
import { ProductCollection } from "../../../lib/enums/product.enum";

const tiles = [
  {
    collection: ProductCollection.MEN,
    title: "Men's",
    image: "/img/aventus.webp",
    bg: "bg-[radial-gradient(90%_80%_at_70%_20%,#6d6d6d_0%,#2b2b2b_55%,#0e0e0e_100%)]",
    text: "text-paper",
    size: "md:col-span-1 aspect-[4/5]",
    wide: false,
  },
  {
    collection: ProductCollection.WOMEN,
    title: "Women's",
    image: "/img/coco-mademoiselle.webp",
    bg: "bg-[radial-gradient(90%_80%_at_30%_20%,#ffffff_0%,#d9d9d6_55%,#a9a9a5_100%)]",
    text: "text-ink",
    size: "md:col-span-1 aspect-[4/5]",
    wide: false,
  },
  {
    collection: ProductCollection.UNISEX,
    title: "Unisex",
    image: "/img/gypsy-water.webp",
    bg: "bg-[linear-gradient(160deg,#c9d4de_0%,#9fb7d1_55%,#6f87a1_100%)]",
    text: "text-ink",
    size: "aspect-[16/10]",
    wide: true,
  },
  {
    collection: ProductCollection.NICHE,
    title: "Niche",
    image: "/img/naxos.webp",
    bg: "bg-[linear-gradient(160deg,#3c5944_0%,#233a2c_55%,#101c14_100%)]",
    text: "text-paper",
    size: "aspect-[16/10]",
    wide: true,
  },
];

/** Kolleksiya bannerlari: MEN'S / WOMEN'S / UNISEX / NICHE */
export default function Collections() {
  return (
    <section className="grid gap-px bg-line md:grid-cols-2" aria-label="Collections">
      {tiles.map((tile) => (
        <Link
          key={tile.collection}
          to={`/products?collection=${tile.collection}`}
          className={`grain group relative flex flex-col items-center justify-end overflow-hidden pb-12 ${tile.bg} ${tile.size} ${tile.text}`}
        >
          <img
            src={tile.image}
            alt=""
            loading="lazy"
            className={`absolute left-1/2 -translate-x-1/2 object-contain transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04] ${
              tile.wide ? "top-[7%] h-[46%] opacity-90" : "top-[8%] h-[62%] grayscale contrast-125"
            }`}
          />
          <h2 className="display relative text-6xl sm:text-7xl lg:text-8xl">{tile.title}</h2>
          <span className="link-quiet relative mt-4">View collection</span>
        </Link>
      ))}
    </section>
  );
}
