import { Link } from "react-router-dom";
import { ProductCollection } from "../../../lib/enums/product.enum";
import { seedImage } from "../../../lib/format";

// Har bir kolleksiya uchun bitta original flakon (backend seed rasmlari)
const tiles = [
  {
    collection: ProductCollection.MEN,
    title: "Men's",
    image: seedImage("aventus"),
    bg: "bg-[radial-gradient(90%_80%_at_70%_20%,#f4f4f3_0%,#d8d9da_60%,#b9bbbe_100%)]",
    imageClass: "grayscale contrast-110",
    size: "aspect-[4/5]",
    wide: false,
  },
  {
    collection: ProductCollection.WOMEN,
    title: "Women's",
    image: seedImage("coco-mademoiselle"),
    bg: "bg-[radial-gradient(90%_80%_at_30%_20%,#fdf7f4_0%,#efdcd5_60%,#ddbfb5_100%)]",
    imageClass: "",
    size: "aspect-[4/5]",
    wide: false,
  },
  {
    collection: ProductCollection.UNISEX,
    title: "Unisex",
    image: seedImage("gypsy-water"),
    bg: "bg-[linear-gradient(160deg,#f3f6f9_0%,#dbe5ee_55%,#bccddd_100%)]",
    imageClass: "",
    size: "aspect-[16/10]",
    wide: true,
  },
  {
    collection: ProductCollection.NICHE,
    title: "Niche",
    image: seedImage("naxos"),
    bg: "bg-[linear-gradient(160deg,#f6f1e7_0%,#e6dac4_55%,#cdb994_100%)]",
    imageClass: "",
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
          className={`grain group relative flex flex-col items-center justify-end overflow-hidden pb-12 text-ink ${tile.bg} ${tile.size}`}
        >
          <img
            src={tile.image}
            alt=""
            loading="lazy"
            className={`absolute left-1/2 -translate-x-1/2 object-contain mix-blend-multiply transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04] ${
              tile.wide ? "top-[7%] h-[48%]" : "top-[8%] h-[58%]"
            } ${tile.imageClass}`}
          />
          <h2 className="display relative text-6xl sm:text-7xl lg:text-8xl">{tile.title}</h2>
          <span className="link-quiet relative mt-4">View collection</span>
        </Link>
      ))}
    </section>
  );
}
