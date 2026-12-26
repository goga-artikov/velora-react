/**
 * NOTALAR LUG'ATI: har bir nota qanday ko'rinadi.
 *   shape — 3D shakli (shapes.ts)
 *   color — o'zining rangi
 *   field — shu nota birinchi bo'lib turgan bo'limning fon rangi
 * Nomlari uch tilda: lib/i18n/notes.ts
 */
export type ShapeName =
  | "seed" | "berry" | "cluster" | "pod" | "bean" | "wrinkled"
  | "slice" | "apple" | "pear"
  | "petal" | "flower" | "leaf"
  | "stick" | "vanilla" | "thread"
  | "chip" | "stone" | "crystal" | "drop" | "pearl";

export interface Ingredient {
  shape: ShapeName;
  color: string;
  field: string;
}

const it = (shape: ShapeName, color: string, field: string): Ingredient => ({ shape, color, field });

export const INGREDIENTS = {
  /* sitrus va mevalar */
  bergamot: it("slice", "#b9c93a", "#e3e79a"),
  lemon: it("slice", "#f5cf2e", "#ffeb8a"),
  orange: it("slice", "#f5861f", "#ffc065"),
  mandarin: it("slice", "#f26a1b", "#ffb072"),
  grapefruit: it("slice", "#ee5a4f", "#ffc0ac"),
  apple: it("apple", "#b9cf4a", "#dce9a6"),
  pear: it("pear", "#c9c14a", "#e4e59a"),
  peach: it("berry", "#f39a6b", "#ffcfae"),
  blackcurrant: it("berry", "#2a1030", "#cdb3dc"),
  raspberry: it("cluster", "#c21e45", "#f3b2bd"),
  driedFruit: it("wrinkled", "#5a2230", "#d9a98c"),
  pomegranate: it("seed", "#a80428", "#ffe2da"),
  /* gullar */
  rose: it("petal", "#f2768b", "#8c0f33"),
  peony: it("petal", "#f58fb0", "#ffd9e2"),
  iris: it("petal", "#8f8ae0", "#3b3f86"),
  violet: it("petal", "#9a6bd6", "#d9c9ee"),
  lavender: it("petal", "#a68fe6", "#5a4796"),
  geranium: it("petal", "#ee5d7c", "#f6c3c0"),
  magnolia: it("petal", "#fbeef0", "#c98aa6"),
  tuberose: it("flower", "#fff7ea", "#7f9d76"),
  jasmine: it("flower", "#fffdf4", "#6f9a82"),
  orangeBlossom: it("flower", "#fff9f0", "#e58a3f"),
  neroli: it("flower", "#fffaf2", "#7fa36f"),
  lily: it("flower", "#ffffff", "#9cc79a"),
  ylang: it("petal", "#f0cf3a", "#f7e6a0"),
  /* o't va barglar */
  sage: it("leaf", "#8fa384", "#c9d2bd"),
  mint: it("leaf", "#4fae83", "#bfe6d3"),
  oregano: it("leaf", "#5f8a3f", "#c8d6a4"),
  rosemary: it("leaf", "#4d7d70", "#b9d3c6"),
  verbena: it("leaf", "#9dc24a", "#e2eeb0"),
  violetLeaf: it("leaf", "#3f8a5c", "#bcdcc0"),
  patchouli: it("leaf", "#8a8a3f", "#4a4526"),
  oakmoss: it("leaf", "#7f9a54", "#3d5438"),
  vetiver: it("stick", "#c9b878", "#616b34"),
  tobacco: it("leaf", "#b06a2c", "#e7c48c"),
  papyrus: it("stick", "#b9b36a", "#e2d6a2"),
  /* ziravorlar */
  saffron: it("thread", "#c4240f", "#f6b48a"),
  cardamom: it("pod", "#9fb066", "#dbe0b4"),
  cinnamon: it("stick", "#9a4a1e", "#e8a26e"),
  pepper: it("berry", "#2f2a26", "#d8cdbd"),
  pinkPepper: it("berry", "#e0566a", "#ffd3cd"),
  juniper: it("berry", "#2f4a7c", "#b6cbe2"),
  licorice: it("stick", "#2a1a1a", "#b98aa0"),
  tonka: it("bean", "#4a2418", "#c98d63"),
  ambrette: it("bean", "#a98a5c", "#efe0bd"),
  vanilla: it("vanilla", "#3a2013", "#f3ddaf"),
  /* yog'ochlar */
  cedar: it("chip", "#b06a3c", "#e6b98f"),
  sandalwood: it("chip", "#c99a66", "#8a4f30"),
  rosewood: it("chip", "#a3483a", "#f0c0aa"),
  oud: it("chip", "#6b3a22", "#d6a87c"),
  birch: it("chip", "#e6ddcc", "#7d8a8f"),
  guaiac: it("chip", "#7d6a45", "#cfc096"),
  /* smola, dengiz, ichimlik */
  amber: it("stone", "#f0941e", "#7a2c10"),
  ambergris: it("stone", "#c9cfd0", "#4f6b7a"),
  frankincense: it("stone", "#f0e2ae", "#6a4a36"),
  firResin: it("stone", "#d9a23a", "#2f4a38"),
  seaSalt: it("crystal", "#f7fcff", "#5f9fb4"),
  cognac: it("drop", "#c8651a", "#f2cf9c"),
  rum: it("drop", "#b5561c", "#f0c79a"),
  musk: it("pearl", "#fbf4f2", "#b9a6c9"),
  aldehydes: it("pearl", "#ffffff", "#a9c6dd"),
} satisfies Record<string, Ingredient>;

export type IngredientKey = keyof typeof INGREDIENTS;
