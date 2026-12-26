import { Product } from "../types/product";
import { ProductCollection } from "../enums/product.enum";
import { IngredientKey, INGREDIENTS } from "./ingredients";

/**
 * HAR BIR ATIRNING HIKOYASI: rangi, notalari va flakon rasmining shakli.
 *
 * Yangi atir qo'shsangiz (admin paneldan), u shu ro'yxatda bo'lmasa ham hikoyasi ochiladi:
 * ranglari kolleksiyasidan olinadi, notalar o'rniga umumiy matn chiqadi.
 * To'liq hikoya uchun pastdagi PERFUMES ga "brend|nom" bilan bitta qator qo'shing.
 */

/** Flakon rasmi 3D ga aylanishi uchun kerakli o'lchamlar (rasm balandligi/eniga nisbatan foizda) */
export interface BottleShape {
  cap: number; // qopqoq qayerda tugaydi (0 = qopqoq ajralmaydi)
  depth: number; // chuqurligi eniga nisbatan: 1 = dumaloq, 0.35 = yassi
  square: number; // kesimi: 2 = aylana, 8 = deyarli to'rtburchak
  capDepth?: number;
  capSquare?: number;
  metal?: "gold" | "silver" | "dark"; // qopqoq ostidagi purkagich
  nozzle?: [x: number, y: number]; // qopqoqsiz flakonda tuman chiqadigan joy
  erase?: [x0: number, y0: number, x1: number, y1: number][]; // 3D da ko'rinmasin (tiniq qopqoq)
  oneSided?: boolean; // orqa tomoni ko'zgudagi aks (bant, qanot kabi nosimmetrik bezak)
}

export interface Look {
  hero: string; // birinchi va oxirgi bo'lim foni
  glance: string; // "Bir qarashda" foni
  notes: [IngredientKey[], IngredientKey[], IngredientKey[]] | null;
  shape: BottleShape;
  model?: "anor"; // tayyor 3D flakon (rasmdan emas)
}

const flat = (cap: number, more: Partial<BottleShape> = {}): BottleShape => ({ cap, depth: 0.36, square: 7, ...more });
const round = (cap: number, more: Partial<BottleShape> = {}): BottleShape => ({ cap, depth: 1, square: 2, ...more });

const PERFUMES: Record<string, Look> = {
  "Maison Francis Kurkdjian|Baccarat Rouge 540": {
    hero: "#a81d33", glance: "#f2c98d",
    notes: [["saffron", "jasmine"], ["ambergris", "amber"], ["cedar", "firResin"]],
    shape: flat(19.8, { depth: 0.6, square: 9, capDepth: 0.7, capSquare: 10 }),
  },
  "Le Labo|Santal 33": {
    hero: "#8a4630", glance: "#a9b7a0",
    notes: [["violet", "cardamom"], ["iris", "papyrus"], ["sandalwood", "cedar"]],
    shape: round(26.3, { metal: "silver" }),
  },
  "Byredo|Gypsy Water": {
    hero: "#7f9f88", glance: "#e9b85e",
    notes: [["juniper", "bergamot"], ["frankincense", "iris"], ["vanilla", "sandalwood"]],
    shape: round(36, { metal: "silver" }),
  },
  "Jo Malone London|Wood Sage & Sea Salt": {
    hero: "#7fb0be", glance: "#d9a77e",
    notes: [["ambrette"], ["seaSalt"], ["sage"]],
    shape: flat(22.4, { depth: 0.62, square: 9, capDepth: 1, capSquare: 2, metal: "silver" }),
  },
  "Dior|Sauvage Elixir": {
    hero: "#e8703a", glance: "#8fb3d9",
    notes: [["grapefruit", "cinnamon"], ["lavender"], ["licorice", "sandalwood"]],
    shape: round(32.8, { metal: "silver" }),
  },
  "Creed|Aventus": {
    hero: "#e0bb4e", glance: "#a9c2cb",
    notes: [["blackcurrant", "bergamot"], ["birch", "patchouli"], ["oakmoss", "musk"]],
    shape: flat(24, { depth: 0.42, square: 3.2, capDepth: 0.7, capSquare: 3, metal: "silver" }),
  },
  "Tom Ford|Oud Wood": {
    hero: "#cf9562", glance: "#b9c0a4",
    notes: [["cardamom", "rosewood"], ["oud", "sandalwood"], ["tonka", "amber"]],
    shape: flat(28, { depth: 0.72, square: 9, capDepth: 0.72, capSquare: 9 }),
  },
  "Chanel|Bleu de Chanel Parfum": {
    hero: "#7ea5d6", glance: "#e6c79c",
    notes: [["lemon", "mint"], ["lavender", "geranium"], ["cedar", "sandalwood"]],
    shape: flat(26.4, { capDepth: 1, capSquare: 2, metal: "silver" }),
  },
  "Chanel|Coco Mademoiselle": {
    hero: "#b8405f", glance: "#7a3049",
    notes: [["orange", "bergamot"], ["rose", "jasmine"], ["patchouli", "vetiver"]],
    shape: flat(15, { capDepth: 0.5, capSquare: 6 }),
  },
  "Dior|Miss Dior": {
    hero: "#a9c8a0", glance: "#b8365d",
    notes: [["lily", "peony"], ["rose", "peach"], ["vanilla", "sandalwood"]],
    shape: flat(0, {
      depth: 0.42, oneSided: true, nozzle: [49.9, 11.8],
      erase: [[30, 0, 70, 4.7], [30, 4.7, 38.3, 19], [61, 4.7, 70, 17.4]],
    }),
  },
  "Yves Saint Laurent|Libre": {
    hero: "#b08fd0", glance: "#33264a",
    notes: [["mandarin", "lavender"], ["orangeBlossom", "jasmine"], ["musk", "vanilla"]],
    shape: flat(23.3, { depth: 0.34, capDepth: 0.9, capSquare: 2.4, oneSided: true }),
  },
  "Guerlain|Shalimar": {
    hero: "#23457f", glance: "#f0d3a6",
    notes: [["bergamot", "lemon"], ["iris", "jasmine"], ["vanilla", "tonka"]],
    shape: round(20.6, { depth: 0.6, square: 2.3, oneSided: true }),
  },
  "Amouage|Interlude Man": {
    hero: "#ecc768", glance: "#efe0c2",
    notes: [["oregano", "bergamot"], ["frankincense", "amber"], ["oud", "sandalwood"]],
    shape: flat(26.4, { depth: 0.42, capDepth: 0.55, capSquare: 3 }),
  },
  "Parfums de Marly|Layton": {
    hero: "#c4d79a", glance: "#c4cce8",
    notes: [["apple", "lavender"], ["geranium", "violet"], ["vanilla", "guaiac"]],
    shape: flat(26, { depth: 0.36, square: 4, capDepth: 0.8, capSquare: 3, metal: "silver" }),
  },
  "Kilian Paris|Angels' Share": {
    hero: "#5c1f1c", glance: "#2f4257",
    notes: [["cognac"], ["cinnamon", "tonka"], ["sandalwood", "vanilla"]],
    shape: round(37.3),
  },
  "Chanel|Allure Homme Sport": {
    hero: "#c23a22", glance: "#4f7288",
    notes: [["mandarin", "orange"], ["pepper", "cedar"], ["vetiver", "tonka"]],
    shape: flat(25.2, { depth: 0.34, capDepth: 1, capSquare: 2, metal: "silver" }),
  },
  "Creed|Green Irish Tweed": {
    hero: "#93c27c", glance: "#e3dcb4",
    notes: [["verbena", "iris"], ["violetLeaf"], ["ambergris", "sandalwood"]],
    shape: flat(24, { depth: 0.42, square: 3.2, capDepth: 0.7, capSquare: 3, metal: "dark" }),
  },
  "Hermès|Terre d'Hermès": {
    hero: "#d8602f", glance: "#8f7a58",
    notes: [["orange", "grapefruit"], ["pepper", "geranium"], ["vetiver", "cedar"]],
    shape: flat(18.4, { depth: 0.42, capDepth: 1, capSquare: 2, metal: "silver" }),
  },
  "Dior|J'adore": {
    hero: "#8c3b5c", glance: "#2f4a3e",
    notes: [["magnolia", "pear"], ["rose", "jasmine"], ["musk", "vanilla"]],
    shape: round(11),
  },
  "Chanel|N°5 Eau de Parfum": {
    hero: "#135460", glance: "#d9bfd1",
    notes: [["aldehydes", "ylang"], ["jasmine", "rose"], ["sandalwood", "vanilla"]],
    shape: flat(16, { capDepth: 0.55, capSquare: 6 }),
  },
  "Lancôme|La Vie Est Belle": {
    hero: "#7d59a2", glance: "#5b3f7a",
    notes: [["blackcurrant", "pear"], ["iris", "jasmine"], ["patchouli", "vanilla"]],
    shape: flat(0, {
      depth: 0.5, square: 4, oneSided: true, metal: "silver", nozzle: [34.5, 12.6],
      erase: [[0, 0, 50.5, 7.2], [0, 7.2, 28.4, 16.8], [41, 7.2, 50, 17.4], [0, 16.8, 26.8, 21.5], [44, 17.4, 49.3, 20.6]],
    }),
  },
  "Tom Ford|Tobacco Vanille": {
    hero: "#e2a83f", glance: "#e8d2a4",
    notes: [["tobacco"], ["vanilla", "tonka"], ["driedFruit"]],
    shape: flat(28, { depth: 0.72, square: 9, capDepth: 0.72, capSquare: 9 }),
  },
  "Maison Margiela|Replica Jazz Club": {
    hero: "#2f4060", glance: "#7c1f2e",
    notes: [["pinkPepper", "neroli"], ["rum", "sage"], ["tobacco", "vanilla"]],
    shape: round(0, { nozzle: [50, 5.5] }),
  },
  "Frédéric Malle|Portrait of a Lady": {
    hero: "#9c1630", glance: "#e6b3bb",
    notes: [["rose"], ["blackcurrant", "raspberry"], ["patchouli", "frankincense"]],
    shape: round(29.6, { metal: "silver" }),
  },
  "Amouage|Reflection Man": {
    hero: "#5f80a3", glance: "#d9b48f",
    notes: [["rosemary", "pinkPepper"], ["neroli", "jasmine"], ["sandalwood", "cedar"]],
    shape: flat(26.4, { depth: 0.42, capDepth: 0.55, capSquare: 3, metal: "silver" }),
  },
  "Velora|Anor": {
    hero: "#f5b1ae", glance: "#eda63c",
    notes: [["pomegranate", "pinkPepper"], ["rose", "saffron"], ["amber", "cedar"]],
    shape: round(0),
    model: "anor",
  },
};

/** Ro'yxatda yo'q atirlar uchun: faqat ranglar */
const DEFAULTS: Record<ProductCollection, Look> = {
  [ProductCollection.MEN]: { hero: "#7d93ad", glance: "#d9c3a0", notes: null, shape: flat(0) },
  [ProductCollection.WOMEN]: { hero: "#dd9aa6", glance: "#8c4a63", notes: null, shape: flat(0) },
  [ProductCollection.UNISEX]: { hero: "#a9bfa6", glance: "#e3bd7a", notes: null, shape: flat(0) },
  [ProductCollection.NICHE]: { hero: "#b8743f", glance: "#e4d3b4", notes: null, shape: flat(0) },
};

const keyOf = (brand: string, name: string): string => `${brand}|${name}`.trim().toLowerCase();
const byKey = new Map(Object.entries(PERFUMES).map(([key, look]) => [key.toLowerCase(), look]));

export const lookOf = (product: Product): Look =>
  byKey.get(keyOf(product.productBrand, product.productName)) ??
  DEFAULTS[product.productCollection] ??
  DEFAULTS[ProductCollection.UNISEX];

/** Olti bo'limning fon ranglari. Nota bo'limlari o'z notasining rangini oladi */
export const fieldsOf = (look: Look): string[] => {
  const [top, heart, base] = look.notes
    ? look.notes.map((notes) => INGREDIENTS[notes[0]].field)
    : ["#efe6da", "#8a5a5f", "#3b2a2c"];
  return [look.hero, top, heart, base, look.glance, look.hero];
};
